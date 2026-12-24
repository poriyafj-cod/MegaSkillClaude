import { PIECES, faNum } from '../data/pieces'
import { go, useReveal } from '../lib/hooks'
import { ArrowIcon } from '../ui/Icons'

export default function About() {
  const ref = useReveal()
  return (
    <main className="page" ref={ref}>
      <div className="shell">
        <div className="section-head reveal">
          <span className="kicker">The Atelier</span>
          <h2 className="section-title">کارِ دست را باید از همه طرف دید</h2>
          <p className="section-sub">
            دیهان یک آتلیهٔ کوچک است: {faNum(PIECES.length)} اثر از اصفهان، قم، فارس، تبریز، سنه،
            میبد، کاشان و شیراز. هر اثر با ابعاد واقعی مدل شده و کنارش نوشته‌ایم جایش کجاست و کجا
            نیست.
          </p>
        </div>

        <div className="two-col" style={{ marginTop: 30 }}>
          <div className="prose reveal">
            <p className="lead">
              خریدار فرش، پیش از رو، پشت آن را نگاه می‌کند. اینجا هم همین کار شدنی است: هر اثر را
              بچرخانید، نزدیک شوید و فرش را روی زمین پهن کنید.
            </p>
            <p>
              مدل‌ها با ابعاد واقعی ساخته شده‌اند؛ یک فرش ۲۰۰ × ۳۰۰ در سالن همان‌قدر جا می‌گیرد که
              در اتاق شما. برای هر اثر نوشته‌ایم چه چیزی دقیقاً یکسان می‌ماند (فرم، ابعاد، نقش) و
              چه چیزی در هر نمونه فرق می‌کند (رنگ پشم، سایهٔ لعاب، ضخامت خط).
            </p>
            <p>
              هیچ آمار ساختگی، نظر جعلی یا نشان اعتماد بی‌پشتوانه‌ای در این سایت نیست. قیمت‌ها در
              این نسخهٔ پیش‌نمایش «نمونه» هستند و پرداخت آنلاین انجام نمی‌شود.
            </p>
            <div className="row">
              <button className="btn btn-gold" onClick={() => go('#/shop')}>
                دیدن ۱۴ اثر
                <ArrowIcon width={18} height={18} />
              </button>
              <button className="btn btn-ghost" onClick={() => go('#/contact')}>
                تماس با آتلیه
              </button>
            </div>
          </div>

          <div className="fact-list reveal">
            <div className="fact">
              <b>شهرها</b>
              <span>اصفهان، قم، فارس، تبریز، سنه، میبد، کاشان، شیراز</span>
            </div>
            <div className="fact">
              <b>دسته‌ها</b>
              <span>فرش، قلیچه، گلیم، تابلوفرش، مفرق، مس، سفال، مینا، فیروزه، خاتم</span>
            </div>
            <div className="fact">
              <b>ابعاد</b>
              <span>از قلیچهٔ ۸۰ × ۱۲۰ تا فرش ۲۰۰ × ۳۰۰</span>
            </div>
            <div className="fact">
              <b>سالن</b>
              <span>صحنهٔ WebGL با ۱۴ طاق؛ نسخهٔ سبک برای موبایل</span>
            </div>
            <div className="fact">
              <b>قیمت‌ها</b>
              <span>همه «نمونه»؛ بدون پرداخت آنلاین</span>
            </div>
          </div>
        </div>

        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="panel reveal" style={{ padding: 'clamp(22px, 4vw, 40px)' }}>
            <h3 className="block-title" style={{ fontSize: '1.05rem' }}>
              چطور سالن را بگردیم
            </h3>
            <ul className="detail-list" style={{ marginTop: 12 }}>
              <li>
                <b>چرخاندن</b>
                <span>در صفحهٔ هر اثر، دکمهٔ «چرخش خودکار» یا «پشت» مدل را می‌چرخاند.</span>
              </li>
              <li>
                <b>پهن کردن</b>
                <span>فرش‌ها دکمهٔ «پهن روی زمین» دارند؛ دوربین بالا می‌رود و فرش روی زمین می‌نشیند.</span>
              </li>
              <li>
                <b>کیفیت سبک</b>
                <span>روی موبایل بازتاب کف و ضدلبه‌ها خاموش می‌شوند تا فریم پایدار بماند.</span>
              </li>
              <li>
                <b>بدون WebGL</b>
                <span>اگر مرورگر پشتیبانی نکند، فقط لایهٔ سه‌بعدی حذف می‌شود؛ متن، تصویر و قیمت‌ها می‌مانند.</span>
              </li>
            </ul>
          </div>
        </section>
      </div>
    </main>
  )
}
