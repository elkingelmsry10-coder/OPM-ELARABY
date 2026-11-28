/* OPM V5.4: bounded read transport. No response cache and no data persistence. */
(function (root) {
  'use strict';
  if (root.__opmNetwork54 || typeof root.__opmReadGvizDirect !== 'function') return;
  var read = root.__opmReadGvizDirect, pending = new Map(), queue = [];
  var active = 0, background = 0, generation = 0;
  var metrics = {started:0,completed:0,failed:0,deduped:0,cancelled:0,peak:0,peakBackground:0,queuedMs:0};
  var LIMIT = 6, BACKGROUND_LIMIT = 3;
  var DEFAULT_TIMEOUT = 50000;
  var PUBLIC_OPS = {ping:1, login:1};
  function currentAuthToken() {
    try { return typeof root.__opmAuthToken === 'function' ? String(root.__opmAuthToken() || '') : ''; }
    catch (_) { return ''; }
  }
  function waitAuthReady() {
    var p = root.__opmAuthPending;
    return p && typeof p.then === 'function' ? p.catch(function () {}) : Promise.resolve();
  }
  function withAuthToken(href) {
    var u = new URL(href);
    var op = u.searchParams.get('op') || 'q';
    if (PUBLIC_OPS[op]) return u.href;
    var tok = currentAuthToken();
    if (tok) u.searchParams.set('token', tok);
    return u.href;
  }
  function notifyIfUnauthorized(result, hadToken) {
    if (hadToken && result && result.gw && result.gw.reasonCode === 'unauthorized') {
      try {
        root.document.dispatchEvent(new CustomEvent('opmAuthUnauthorized', {
          detail: { message: (result.errors && result.errors[0] && result.errors[0].message) || '' }
        }));
      } catch (_) {}
    }
    return result;
  }
  function abortError() { return new DOMException('تم إلغاء القراءة السابقة.', 'AbortError'); }
  function eligible(url, options) {
    if (options.format !== 'api') return false;
    return url.protocol === 'https:' && url.hostname === 'script.google.com' &&
      /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname);
  }
  function priorityFor(options, bg) {
    var value = Number(options.priority);
    if (!Number.isFinite(value)) value = bg ? 9 : 3;
    return bg ? Math.max(8, value) : value;
  }
  function keyFor(url, options) {
    var key = new URL(url.href);
    ['_', '_t', '_r', 't', 'cachebust', 'nocache', 'callback', 'token'].forEach(function (name) { key.searchParams.delete(name); });
    key.searchParams.sort();
    // URL retains ifHash, fresh, book, query, transport and all other semantic fields.
    // Per-call transport budgets must never adopt a previous caller's options.
    return generation + '|' + key.href + '|' + Number(options.timeout || DEFAULT_TIMEOUT);
  }
  function forget(task) {
    if (pending.get(task.key) === task) pending.delete(task.key);
  }
  function finishWatcher(watcher, error, result) {
    if (watcher.done) return;
    watcher.done = true;
    if (watcher.signal) watcher.signal.removeEventListener('abort', watcher.abort);
    watcher.task.watchers.delete(watcher);
    error ? watcher.reject(error) : watcher.resolve(result);
  }
  function subscribe(task, signal) {
    return new Promise(function (resolve, reject) {
      var watcher = {task:task,signal:signal,resolve:resolve,reject:reject,done:false};
      watcher.abort = function () {
        metrics.cancelled++;
        finishWatcher(watcher, abortError());
        if (!task.watchers.size) {
          if (task.state === 'queued') task.state = 'cancelled';
          task.controller.abort();
          forget(task);
        }
      };
      task.watchers.add(watcher);
      if (signal) {
        signal.addEventListener('abort', watcher.abort, {once:true});
        if (signal.aborted) watcher.abort();
      }
    });
  }
  function choose() {
    var best = -1, score = Infinity, now = Date.now();
    for (var i = 0; i < queue.length; i++) {
      var task = queue[i];
      if (task.state !== 'queued' || !task.watchers.size || task.background && background >= BACKGROUND_LIMIT) continue;
      var rank = task.priority - Math.min(12, Math.floor((now - task.enqueuedAt) / 10000));
      if (rank < score) { best = i; score = rank; }
    }
    return best;
  }
  function drain() {
    // Leave the initial page load independent of slow Google JSONP scripts.
    if (root.document.readyState !== 'complete' && !ready) return;
    queue = queue.filter(function (task) { return task.state === 'queued' && task.watchers.size; });
    while (active < LIMIT) {
      var index = choose();
      if (index < 0) break;
      var task = queue.splice(index, 1)[0];
      start(task);
    }
  }
  function start(task) {
    task.state = 'running';
    active++;
    if (task.background) background++;
    metrics.started++;
    metrics.peak = Math.max(metrics.peak, active);
    metrics.peakBackground = Math.max(metrics.peakBackground, background);
    metrics.queuedMs += Math.max(0, Date.now() - task.enqueuedAt);
    var hadToken = false;
    waitAuthReady().then(function () {
      if (!task.watchers.size || task.generation !== generation || root.navigator.onLine === false) throw abortError();
      var reqUrl = withAuthToken(task.url);
      var parsed = new URL(reqUrl);
      var op = parsed.searchParams.get('op') || 'q';
      hadToken = parsed.searchParams.has('token');
      if (!PUBLIC_OPS[op] && !hadToken) throw abortError();
      var attemptRead = function (tryNo) {
        return read.call(root, reqUrl, task.options).then(function (res) {
          var isBusy = res && ((res.gw && res.gw.reasonCode === 'busy') || (res.errors && res.errors[0] && res.errors[0].reason === 'busy'));
          if (isBusy && tryNo < 1 && task.watchers.size && task.generation === generation && root.navigator.onLine !== false) {
            return new Promise(function (r) { setTimeout(r, 1400); }).then(function () { return attemptRead(tryNo + 1); });
          }
          return res;
        }, function (err) {
          var aborted = err && (err.name === 'AbortError' || task.controller.signal.aborted);
          if (!aborted && tryNo < 1 && task.watchers.size && task.generation === generation && root.navigator.onLine !== false) {
            return new Promise(function (r) { setTimeout(r, 1400); }).then(function () { return attemptRead(tryNo + 1); });
          }
          throw err;
        });
      };
      return attemptRead(0);
    }).then(function (result) {
      if (task.generation !== generation) throw abortError();
      notifyIfUnauthorized(result, hadToken);
      metrics.completed++;
      Array.from(task.watchers).forEach(function (watcher) { finishWatcher(watcher, null, result); });
    }, function (error) {
      metrics.failed++;
      Array.from(task.watchers).forEach(function (watcher) { finishWatcher(watcher, error); });
    }).catch(function (error) {
      metrics.failed++;
      Array.from(task.watchers).forEach(function (watcher) { finishWatcher(watcher, error); });
    }).finally(function () {
      task.state = 'settled';
      forget(task);
      active--;
      if (task.background) background--;
      drain();
    });
  }
  root.__opmReadGvizDirect = function (input, options) {
    options = options || {};
    var url;
    try { url = new URL(input); } catch (_) { return read.call(root, input, options); }
    if (!eligible(url, options)) return read.call(root, input, options);
    if (options.signal && options.signal.aborted) return Promise.reject(abortError());
    if (root.navigator.onLine === false) return Promise.reject(new Error('بدون اتصال · آخر بيانات مؤكدة محفوظة.'));
    var key = keyFor(url, options), task = pending.get(key);
    if (task) {
      metrics.deduped++;
      task.priority = Math.min(task.priority, priorityFor(options, task.background));
    }
    else {
      var operation = url.searchParams.get('op') || 'q';
      var bg = /^(probe|check|batch|stats|ping)$/.test(operation);
      var controller = new AbortController();
      task = {key:key,url:input,controller:controller,background:bg,priority:priorityFor(options, bg),
        options:Object.assign({}, options, {
          managed:true, once:true, timeout:options.timeout || DEFAULT_TIMEOUT, signal:controller.signal
        }),
        enqueuedAt:Date.now(),generation:generation,state:'queued',watchers:new Set()};
      pending.set(key, task);
      queue.push(task);
    }
    var result = subscribe(task, options.signal);
    drain();
    return result;
  };
  // The open Journey page has one cancellable read of its own, independent
  // of the regular source queue and page-load completion.
  root.__opmReadJourneyGateway = function (input, options) {
    var url = new URL(input);
    var configured = new URL(root.OPM_GATEWAY_URL || root.OPM_CONFIG?.gateway);
    var operation = url.searchParams.get('op');
    if (!eligible(url, {format:'api'}) || url.origin + url.pathname !== configured.origin + configured.pathname ||
        operation !== 'journeySummary') {
      return Promise.reject(new Error('Invalid Journey gateway'));
    }
    return waitAuthReady().then(function () {
      var tok = currentAuthToken();
      if (!tok) throw abortError();
      url.searchParams.set('token', tok);
      return read.call(root, url.href, {
        format:'api', once:true, managed:true, timeout:options.timeout, signal:options.signal
      }).then(function (result) { return notifyIfUnauthorized(result, true); });
    });
  };
  root.__opmGatewayAuthCall = function (params, timeoutMs) {
    var endpoint = String(root.OPM_GATEWAY_URL || root.OPM_CONFIG?.gateway || '');
    if (!endpoint) return Promise.reject(new Error('رابط البوابة غير مهيأ.'));
    var url = new URL(endpoint);
    if (!eligible(url, {format:'api'})) return Promise.reject(new Error('رابط بوابة غير صالح.'));
    var op = String((params && params.op) || '');
    Object.keys(params || {}).forEach(function (k) {
      if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
        url.searchParams.set(k, String(params[k]));
      }
    });
    var hadToken = false;
    if (op !== 'login' && op !== 'ping') {
      var tok = currentAuthToken();
      if (tok && !url.searchParams.has('token')) url.searchParams.set('token', tok);
      hadToken = url.searchParams.has('token');
    }
    return read.call(root, url.href, {
      format:'api', once:true, managed:true, timeout:timeoutMs || 25000
    }).then(function (result) { return notifyIfUnauthorized(result, hadToken); });
  };
  function cancelPending() {
    generation++;
    Array.from(pending.values()).forEach(function (task) {
      Array.from(task.watchers).forEach(function (watcher) { metrics.cancelled++; finishWatcher(watcher, abortError()); });
      if (task.state === 'queued') task.state = 'cancelled';
      task.controller.abort();
      forget(task);
    });
    queue = [];
    // Google may finish work it already accepted. Its reply can no longer be applied.
  }
  root.document.addEventListener('elAuthStateChanged', function (event) {
    if (event.detail && event.detail.locked) cancelPending();
  });
  var ready = false;
  function openQueue() { ready = true; drain(); }
  function afterDom() { setTimeout(openQueue, 150); }
  if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', afterDom, {once:true});
  else if (root.document.readyState !== 'complete') afterDom();
  root.addEventListener('load', drain, {once:true});
  root.addEventListener('offline', cancelPending);
  root.addEventListener('pageshow', drain);
  root.addEventListener('pagehide', cancelPending);
  root.__opmNetwork54 = Object.freeze({
    version:'5.4',
    snapshot:function () { return Object.assign({active:active,background:background,queued:queue.filter(function (task) {return task.state === 'queued';}).length,limit:LIMIT,backgroundLimit:BACKGROUND_LIMIT}, metrics); }
  });
})(window);
