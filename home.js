const articlesScroller = document.getElementById("home-articles");
const articleControls = document.getElementById("home-articles-controls");
const previousButton = document.getElementById("home-articles-previous");
const nextButton = document.getElementById("home-articles-next");

if (articlesScroller && articleControls && previousButton && nextButton) {
  const updateArticleControls = () => {
    const maxScrollLeft = articlesScroller.scrollWidth - articlesScroller.clientWidth;
    const hasOverflow = maxScrollLeft > 1;
    const styles = getComputedStyle(articlesScroller);
    const leftEdge = (Number.parseFloat(styles.paddingLeft) || 0) + 1;
    const rightEdge = (Number.parseFloat(styles.paddingRight) || 0) + 1;

    articleControls.hidden = !hasOverflow;
    previousButton.hidden = !hasOverflow || articlesScroller.scrollLeft <= leftEdge;
    nextButton.hidden = !hasOverflow || articlesScroller.scrollLeft >= maxScrollLeft - rightEdge;
  };

  const scrollByArticle = (direction) => {
    const firstArticle = articlesScroller.querySelector(".blog-card");
    if (!firstArticle) {
      return;
    }

    const gap = Number.parseFloat(getComputedStyle(articlesScroller).columnGap) || 0;
    articlesScroller.scrollBy({
      left: direction * (firstArticle.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  };

  previousButton.addEventListener("click", () => scrollByArticle(-1));
  nextButton.addEventListener("click", () => scrollByArticle(1));
  articlesScroller.addEventListener("scroll", updateArticleControls, { passive: true });
  window.addEventListener("resize", updateArticleControls);
  updateArticleControls();
}