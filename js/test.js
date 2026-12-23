var TEST_SIZE = 25;
var exam, cur = 0;
loadBanks().then(function (b) {
  var id = param('d'), bank = b[id];
  if (!bank) { location.href = 'index.html'; return; }
  exam = JSON.parse(sessionStorage.getItem('exam') || 'null');
  if (!exam || exam.id !== id || exam.finished) {
    var qs = shuffle(bank.questions.slice()).slice(0, TEST_SIZE).map(function (q) {
      var opts = shuffle(q.answers.map(function (text, i) { return { text: text, ok: i === q.correctAnswer }; }));
      return { question: q.question, answers: opts.map(function (o) { return o.text; }),
               correct: opts.findIndex(function (o) { return o.ok; }), chosen: null };
    });
    exam = { id: id, name: bank.name, questions: qs };
    save();
  }
  document.getElementById('disc').textContent = exam.name;
  render();
});
function save() { sessionStorage.setItem('exam', JSON.stringify(exam)); }
function render() {
  var q = exam.questions[cur], n = exam.questions.length;
  document.getElementById('counter').textContent = (cur + 1) + ' / ' + n;
  document.getElementById('badge').textContent = 'Вопрос ' + (cur + 1) + ' из ' + n;
  document.getElementById('progress').style.width = ((cur + 1) / n * 100) + '%';
  document.getElementById('question').textContent = q.question;
  var box = document.getElementById('answers'); box.innerHTML = '';
  q.answers.forEach(function (a, i) {
    var el = document.createElement('button');
    el.className = 'option' + (q.chosen === i ? ' sel' : '');
    el.innerHTML = '<span class="radio"></span>' + esc(a);
    el.onclick = function () { q.chosen = i; save(); render(); };
    box.appendChild(el);
  });
  document.getElementById('prev').disabled = cur === 0;
  var next = document.getElementById('next');
  next.textContent = cur === n - 1 ? 'Завершить тест' : 'Следующий вопрос →';
  var dots = document.getElementById('dots'); dots.innerHTML = '';
  exam.questions.forEach(function (x, i) {
    var d = document.createElement('span'); d.textContent = i + 1;
    d.className = (x.chosen !== null ? 'done' : '') + (i === cur ? ' cur' : '');
    d.onclick = function () { cur = i; render(); };
    dots.appendChild(d);
  });
  var card = document.getElementById('card'); card.style.animation = 'none'; card.offsetHeight; card.style.animation = '';
}
document.getElementById('prev').onclick = function () { if (cur > 0) { cur--; render(); } };
document.getElementById('next').onclick = function () {
  if (cur < exam.questions.length - 1) { cur++; render(); return; }
  var skipped = exam.questions.filter(function (q) { return q.chosen === null; }).length;
  if (skipped && !confirm('Пропущено вопросов: ' + skipped + '. Завершить тест?')) return;
  exam.finished = true; save(); location.href = 'result.html';
};
