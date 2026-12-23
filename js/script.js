// Общие функции: загрузка баз вопросов из questions/*.js (работает через file:// без сервера)
var BANKS = {};
function registerDiscipline(d) { BANKS[d.id] = d; }
function loadScript(src) {
  return new Promise(function (ok, fail) {
    var s = document.createElement('script'); s.src = src; s.onload = ok;
    s.onerror = function () { fail(src); }; document.head.appendChild(s);
  });
}
function loadBanks() {
  return loadScript('questions/list.js').then(function () {
    return DISCIPLINE_FILES.reduce(function (p, f) {
      return p.then(function () { return loadScript('questions/' + f); });
    }, Promise.resolve());
  }).then(function () { return BANKS; });
}
function shuffle(a) {
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function param(n) { return new URLSearchParams(location.search).get(n); }
function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

// Главная страница
if (document.getElementById('discList')) {
  var chosen = null;
  loadBanks().then(function (b) {
    var box = document.getElementById('discList');
    Object.keys(b).forEach(function (id) {
      var el = document.createElement('button'); el.className = 'option';
      el.innerHTML = '<span class="radio"></span>' + esc(b[id].name) + '<small>' + b[id].questions.length + ' вопр.</small>';
      el.onclick = function () {
        box.querySelectorAll('.option').forEach(function (o) { o.classList.remove('sel'); });
        el.classList.add('sel'); chosen = id; document.getElementById('start').disabled = false;
      };
      box.appendChild(el);
    });
  });
  document.getElementById('start').onclick = function () {
    if (!chosen) return;
    sessionStorage.removeItem('exam'); location.href = 'test.html?d=' + chosen;
  };
}
