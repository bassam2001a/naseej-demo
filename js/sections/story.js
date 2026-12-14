// سكشن «حكايتنا» — صورة + نص + زر
const brush =
  '<svg viewBox="0 0 186 15" preserveAspectRatio="none" aria-hidden="true"><path d="M3 11.5C44 4.5 118 3.5 183 9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';

export function storyMarkup() {
  return `
<section class="container" id="about">
  <div class="story">
    <div class="story-media"><img src="assets/h3-cotton.webp" alt="أقمشة قطن مطوية" loading="lazy" width="1000" height="1000"></div>
    <div class="story-copy">
      <span class="eyebrow">حكايتنا</span>
      <h2 class="sec-title"><span class="brush">خامات تحبها${brush}</span></h2>
      <p>نسيج بدأ من فكرة بسيطة: هدوم تلبسها كل يوم وتفضل مرتاح فيها. بنختار الأقمشة بنفسنا، من قطن مصري وكتان طبيعي، وبنشتغل مع ورش صغيرة في القاهرة عشان القَصّة تطلع مظبوطة والمقاس يبقى زي ما هو مكتوب.</p>
      <p>من غير صور مبالغ فيها ولا مقاسات غريبة. اللي في الصورة هو اللي بيوصلك.</p>
      <a class="btn btn-outline" href="#cats">اتفرج على الأقسام</a>
    </div>
  </div>
</section>`;
}
