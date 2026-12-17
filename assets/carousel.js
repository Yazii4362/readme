// 가로 스와이프 캐러셀 — 앱 화면 미리보기
// .au-carousel[data-carousel] 안의 .auc-track 을 좌우로 넘기면 아래 점 표시가 따라오고,
// 점을 누르면 그 화면으로 이동한다. 스크립트가 없어도 스와이프·스크롤은 그대로 동작한다.
(function () {
  var roots = document.querySelectorAll('[data-carousel]');
  Array.prototype.forEach.call(roots, function (root) {
    var track = root.querySelector('.auc-track');
    var dotsBox = root.querySelector('.auc-dots');
    if (!track || !dotsBox || !track.children.length) return;

    var slides = Array.prototype.slice.call(track.children);
    var dots = [];

    function goTo(slide) {
      var gap = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : 0;
      var index = slides.indexOf(slide);
      var start = slides[0].offsetLeft;
      var left = start + index * gap - Math.max(0, (track.clientWidth - slide.offsetWidth) / 2);
      track.scrollTo({ left: left, behavior: 'smooth' });
    }

    slides.forEach(function (slide, i) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'auc-dot';
      dot.setAttribute('aria-label', (i + 1) + ' / ' + slides.length + ' 화면');
      dot.addEventListener('click', function () { goTo(slide); });
      dotsBox.appendChild(dot);
      dots.push(dot);
    });

    function current() {
      var center = track.scrollLeft + track.clientWidth / 2;
      var index = 0;
      var best = Infinity;
      slides.forEach(function (slide, i) {
        var middle = slide.offsetLeft + slide.offsetWidth / 2;
        var distance = Math.abs(middle - center);
        if (distance < best) { best = distance; index = i; }
      });
      return index;
    }

    var ticking = false;
    function refresh() {
      var index = current();
      dots.forEach(function (dot, i) {
        if (i === index) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }

    track.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { refresh(); ticking = false; });
    }, { passive: true });

    window.addEventListener('resize', refresh);
    refresh();
  });
})();
