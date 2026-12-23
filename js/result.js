var exam = JSON.parse(sessionStorage.getItem('exam') || 'null');
if (!exam || !exam.finished) location.href = 'index.html';
else {
  var right = 0, wrong = 0, skip = 0, n = exam.questions.length;
  exam.questions.forEach(function (q) {
    if (q.chosen === null) skip++; else if (q.chosen === q.correct) right++; else wrong++;
  });
  var pct = Math.round(right * 100 / n); // при 25 вопросах = правильные × 4
  document.getElementById('disc').textContent = exam.name;
  document.getElementById('right').textContent = right;
  document.getElementById('wrong').textContent = wrong;
  document.getElementById('skip').textContent = skip;
  document.getElementById('pct').textContent = pct + '%';
  var color = pct >= 70 ? '#22a06b' : pct >= 50 ? '#f59e0b' : '#e5484d';
  var arc = document.getElementById('arc'); arc.setAttribute('stroke', color);
  setTimeout(function () { arc.style.strokeDashoffset = 534 * (1 - pct / 100); }, 50);
  document.getElementById('msg').textContent = pct >= 90 ? 'Отлично!' : pct >= 70 ? 'Хорошо!' : pct >= 50 ? 'Удовлетворительно' : 'Нужно ещё повторить';
  document.getElementById('again').href = 'test.html?d=' + exam.id;
  document.getElementById('again').onclick = function () { sessionStorage.removeItem('exam'); };
}

// Разбор ответов
if (exam && exam.finished) {
  var list = document.getElementById('reviewList'), box = document.getElementById('reviewBox');
  exam.questions.forEach(function (q, i) {
    var st = q.chosen === null ? 'skip' : q.chosen === q.correct ? 'right' : 'wrong';
    var label = { right: '✓ Правильно', wrong: '✗ Ошибка', skip: '— Пропущен' }[st];
    var html = '<div class="rv-head"><span class="badge">Вопрос ' + (i + 1) + '</span><span class="rv-st ' + st + '">' + label + '</span></div>' +
      '<div class="rv-q">' + esc(q.question) + '</div>';
    q.answers.forEach(function (a, j) {
      var cls = j === q.correct ? 'ok' : j === q.chosen ? 'bad' : '';
      var note = j === q.correct ? '<small>правильный ответ</small>' : j === q.chosen ? '<small>ваш ответ</small>' : '';
      if (j === q.correct && j === q.chosen) note = '<small>ваш ответ — верно</small>';
      html += '<div class="rv-a ' + cls + '">' + esc(a) + note + '</div>';
    });
    var card = document.createElement('div'); card.className = 'card rv ' + st; card.dataset.st = st;
    card.innerHTML = html; list.appendChild(card);
  });
  document.getElementById('review').onclick = function () {
    box.hidden = false; box.scrollIntoView({ behavior: 'smooth' });
  };
  box.querySelectorAll('.chip').forEach(function (c) {
    c.onclick = function () {
      box.querySelectorAll('.chip').forEach(function (x) { x.classList.remove('on'); }); c.classList.add('on');
      list.querySelectorAll('.rv').forEach(function (r) { r.hidden = c.dataset.f !== 'all' && r.dataset.st !== c.dataset.f; });
    };
  });
}
function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
