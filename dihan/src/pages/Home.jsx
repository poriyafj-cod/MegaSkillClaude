import { PIECES, faNum } from '../data/pieces'
import { go, useReveal } from '../lib/hooks'
import { PieceCard } from '../ui/Chrome'
import { ArrowIcon } from '../ui/Icons'

const featured = PIECES.filter((p) => p.featured)

export default function Home({ onSalon, webgl }) {
  const ref = useReveal()

  return (
    <main className="home-main" ref={ref}>
      {/* ------------------------------- هیرو ------------------------------- */}
      <section className="hero">
        <div className="shell hero-inner">
          <span className="eyebrow reveal">آتلیهٔ دیهان · اصفهان</span>
          <h1 className="reveal">
            زیباترین چیزِ خانه،
            <br />
            <em>کارِ دست</em> است
          </h1>
          <p className="lede reveal">
            فرش و قلیچهٔ دستباف، ابریشم، تابلوفرش، گلیم، مفرق و مس. ۱۴ اثر، هر کدام با ابعاد
            واقعی در سالن سه‌بعدی؛ بچرخانید، نزدیک شوید و روی زمین پهن کنید.
          </p>
          <div className="hero-cta reveal">
            <button className="btn btn-gold" onClick={() => go('#/shop')}>
              ورود به فروشگاه
              <ArrowIcon width={18} height={18} />
            </button>
            <button className="btn btn-ghost" onClick={onSalon}>
              گردش در سالن سه‌بعدی
            </button>
          </div>
          <div className="hero-meta reveal">
            <span>{faNum(PIECES.length)} اثر</span>
            <span>ابعاد واقعی</span>
            <span>شناسنامهٔ اصالت</span>
            <span>{webgl ? 'صحنهٔ WebGL' : 'نمای تصویری'}</span>
          </div>

          <div className="trust reveal">
            <div className="trust-item">
              <b>ارسال بیمه‌شده</b>
              <span>۳۵۰٬۰۰۰ تومان؛ از ۲۵ میلیون به بالا رایگان.</span>
            </div>
            <div className="trust-item">
              <b>مرجوعی ۷ روزه</b>
              <span>اگر با آنچه دیده‌اید مغایرت داشت.</span>
            </div>
            <div className="trust-item">
              <b>شناسنامهٔ اصالت</b>
              <span>نام استادکار، شهر، تاریخ و شمارهٔ یکتا.</span>
            </div>
            <div className="trust-item">
              <b>ابعاد واقعی</b>
              <span>مدل‌ها با اندازهٔ سانتی‌متری ساخته شده‌اند.</span>
            </div>
          </div>
        </div>
        <span className="hero-hint">اسکرول</span>
      </section>

      {/* ------------------------------ سالن ------------------------------ */}
      <section className="section">
        <div className="shell">
          <div className="panel" style={{ padding: 'clamp(22px, 4vw, 44px)' }}>
            <div className="section-head reveal" style={{ marginBottom: 20 }}>
              <span className="kicker">The Hall</span>
              <h2 className="section-title">کارِ دست را باید از همه طرف دید</h2>
              <p className="section-sub">
                خریدار فرش، پیش از رو، پشت آن را نگاه می‌کند. اینجا هم همین کار شدنی است: هر اثر را
                بچرخانید، نزدیک شوید و فرش را روی زمین پهن کنید. کنار هر اثر نوشته‌ایم جایش کجاست و
                کجا نیست.
              </p>
            </div>
            <div className="row">
              <button className="btn btn-gold reveal" onClick={onSalon}>
                ورود به سالن
                <ArrowIcon width={18} height={18} />
              </button>
              <button className="btn btn-ghost reveal" onClick={() => go('#/shop')}>
                فهرست ۱۴ اثر و قیمت‌ها
              </button>
            </div>
            <p className="muted reveal" style={{ marginTop: 16 }}>
              {webgl
                ? 'صحنه با WebGL ساخته می‌شود؛ روی موبایل سبک‌تر و با کیفیت پایین‌تر اجرا می‌شود و اگر مرورگر پشتیبانی نکند، همان فهرست تصویری می‌ماند.'
                : 'مرورگر شما WebGL را در دسترس نگذاشته است؛ سالن به‌صورت تصویری نمایش داده می‌شود و همهٔ اطلاعات و قیمت‌ها سر جای خودشان هستند.'}
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------- آثار برگزیده ---------------------------- */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div className="section-head reveal">
            <span className="kicker">Selected</span>
            <h2 className="section-title">پنج اثر از سالن</h2>
            <p className="section-sub">
              از فرش اصفهان تا گلیم لوزی؛ هر کارت به صفحهٔ همان اثر می‌رود، جایی که می‌شود مدل را
              چرخاند و پشتش را دید.
            </p>
          </div>
          <div className="grid-pieces">
            {featured.map((p) => (
              <PieceCard key={p.id} piece={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------- روایت ------------------------------- */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell two-col">
          <div className="prose reveal">
            <span className="kicker">Why hand-made</span>
            <p className="lead">هیچ دو گره‌ای مثل هم نیست؛ همین تفاوت، دلیلِ بودنِ آن است.</p>
            <p>
              رنگ پشم در هر دیگ کمی فرق می‌کند، دست بافنده در هر ردیف کمی می‌لرزد و همین دو چیز
              است که کار دست را از کار ماشین جدا می‌کند. ما همین تفاوت‌ها را پنهان نمی‌کنیم؛ در
              صفحهٔ هر اثر نوشته‌ایم چه چیزی دقیقاً یکسان می‌ماند و چه چیزی نه.
            </p>
            <p>
              همهٔ مدل‌ها با ابعاد سانتی‌متری ساخته شده‌اند تا پیش از خرید بدانید یک فرش ۲۰۰ × ۳۰۰
              در اتاق شما چه نسبتی با مبل و دیوار می‌سازد.
            </p>
          </div>
          <div className="fact-list reveal">
            <div className="fact">
              <b>فرم و ابعاد</b>
              <span>یکی، مطابق مدل سه‌بعدی</span>
            </div>
            <div className="fact">
              <b>رنگ و بافت</b>
              <span>در هر نمونه کمی متفاوت</span>
            </div>
            <div className="fact">
              <b>قیمت‌ها</b>
              <span>در این نسخه «نمونه»</span>
            </div>
            <div className="fact">
              <b>ارسال</b>
              <span>بیمه‌شده، با شناسنامه</span>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------- فراخوان ------------------------------- */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="shell">
          <div
            className="panel reveal"
            style={{ padding: 'clamp(24px, 5vw, 52px)', display: 'grid', gap: 18, justifyItems: 'start' }}
          >
            <span className="kicker">The Collection</span>
            <h2 className="section-title" style={{ maxWidth: '24ch' }}>
              همهٔ ۱۴ اثر، با قیمت و جای درستشان
            </h2>
            <p className="section-sub">
              فرش و قلیچه، گلیم، تابلوفرش، مفرق، مس، سفال، مینا، فیروزه و خاتم.
            </p>
            <div className="row">
              <button className="btn btn-gold" onClick={() => go('#/shop')}>
                دیدن فروشگاه
                <ArrowIcon width={18} height={18} />
              </button>
              <button className="btn btn-ghost" onClick={onSalon}>
                نمای سه‌بعدی سالن
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
