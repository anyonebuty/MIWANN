import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Bot,
  Compass,
  Home,
  Map,
  MapPin,
  MessageCircle,
  Mountain,
  Send,
  Sparkles,
  Wifi,
  BatteryFull,
  Waves,
} from "lucide-react";

type Page =
  | { kind: "home" }
  | { kind: "map" }
  | { kind: "chat"; context?: string }
  | { kind: "category"; category: string }
  | { kind: "detail"; location: string; category: string };

type Category = {
  id: string;
  title: string;
  eyebrow: string;
  image: string;
  color: string;
  icon: typeof Mountain;
  verified: boolean;
  locations: { name: string; image: string; note: string }[];
};

const categories: Category[] = [
  {
    id: "mosques",
    title: "المساجد",
    eyebrow: "عمارة وحكايات",
    image: "/photos/nabawi.jpg",
    color: "#087C72",
    icon: Sparkles,
    verified: true,
    locations: [
      { name: "المسجد النبوي", image: "/photos/nabawi.jpg", note: "مساحة تجريبية لحكاية المكان ومصادرها." },
      { name: "مسجد قباء", image: "/photos/nabawi.jpg", note: "وصف موجز سيُستكمل بمحتوى موثّق." },
      { name: "مسجد القبلتين", image: "/photos/nabawi.jpg", note: "بطاقة أولية بانتظار الصورة والمحتوى." },
    ],
  },
  {
    id: "mountains",
    title: "الجبال",
    eyebrow: "تضاريس وذاكرة",
    image: "/photos/uhud.jpg",
    color: "#55A8D1",
    icon: Mountain,
    verified: false,
    locations: [
      { name: "جبل أحد", image: "/photos/uhud.jpg", note: "محتوى وصورة استكشافية قابلة للاستبدال." },
      { name: "جبل عير", image: "/photos/uhud.jpg", note: "وصف موجز سيُستكمل بمحتوى موثّق." },
      { name: "جبل الرماة / سيد الشهداء", image: "/photos/uhud.jpg", note: "بطاقة أولية بانتظار المحتوى النهائي." },
    ],
  },
  {
    id: "valleys",
    title: "الأودية",
    eyebrow: "ممرات ومشاهد",
    image: "/photos/valley.jpg",
    color: "#D98BA0",
    icon: Waves,
    verified: false,
    locations: [
      { name: "موقع وادٍ — 01", image: "/photos/valley.jpg", note: "اسم ومعلومات الموقع قيد التوثيق." },
      { name: "موقع وادٍ — 02", image: "/photos/valley.jpg", note: "عنصر نائب واضح للمحتوى القادم." },
      { name: "موقع وادٍ — 03", image: "/photos/valley.jpg", note: "سيتم إضافة الموقع والصورة الموثّقة." },
    ],
  },
  {
    id: "wells",
    title: "الآبار",
    eyebrow: "ماء وأثر",
    image: "/photos/well.jpg",
    color: "#79563F",
    icon: Compass,
    verified: false,
    locations: [
      { name: "موقع بئر — 01", image: "/photos/well.jpg", note: "اسم ومعلومات الموقع قيد التوثيق." },
      { name: "موقع بئر — 02", image: "/photos/well.jpg", note: "عنصر نائب واضح للمحتوى القادم." },
      { name: "موقع بئر — 03", image: "/photos/well.jpg", note: "سيتم إضافة الموقع والصورة الموثّقة." },
    ],
  },
];

const suggestions = [
  "أعطني تفاصيل أكثر.",
  "هل توجد قصص أخرى عن هذا المكان؟",
  "ما أهمية هذا الموقع تاريخيًا؟",
  "اعرض لي مصادر المعلومة.",
  "اقترح عليّ مكانًا آخر لاكتشافه.",
];

function App() {
  const [page, setPage] = useState<Page>({ kind: "home" });
  const [history, setHistory] = useState<Page[]>([]);

  const navigate = (next: Page) => {
    setHistory((old) => [...old, page]);
    setPage(next);
    document.querySelector<HTMLElement>(".app-viewport")?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const back = () => {
    const previous = history[history.length - 1] ?? { kind: "home" as const };
    setHistory((old) => old.slice(0, -1));
    setPage(previous);
    document.querySelector<HTMLElement>(".app-viewport")?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const content = (() => {
    if (page.kind === "home") return <HomePage navigate={navigate} />;
    if (page.kind === "category") {
      const category = categories.find((item) => item.id === page.category)!;
      return <CategoryPage category={category} navigate={navigate} back={back} />;
    }
    if (page.kind === "detail") {
      const category = categories.find((item) => item.id === page.category)!;
      const location = category.locations.find((item) => item.name === page.location) ?? category.locations[0];
      return <DetailPage category={category} location={location} navigate={navigate} back={back} />;
    }
    if (page.kind === "map") return <MapPage navigate={navigate} />;
    return <ChatPage context={page.context} />;
  })();

  const active = page.kind === "map" ? "map" : page.kind === "chat" ? "chat" : "home";

  return (
    <div className="app-stage">
      <section className="device-frame" aria-label="نموذج تطبيق جوال">
        <StatusBar />
        <div className="app-viewport">
          {content}
        </div>
        {page.kind !== "chat" && (
          <button
            className="floating-narrator"
            aria-label="افتح راوي"
            onClick={() => navigate({ kind: "chat" })}
          >
            <span className="assistant-pulse" />
            <Bot size={22} strokeWidth={1.8} />
          </button>
        )}
        <BottomNav active={active} navigate={navigate} />
        <span className="home-indicator" />
      </section>
    </div>
  );
}

function StatusBar() {
  return (
    <div className="status-bar" aria-hidden="true">
      <span>9:41</span>
      <span className="dynamic-island" />
      <span className="status-icons"><i /><i /><i /><Wifi size={13} /><BatteryFull size={16} /></span>
    </div>
  );
}

function HomePage({ navigate }: { navigate: (page: Page) => void }) {
  return (
    <main className="page home-page">
      <header className="hero">
        <img className="hero-zigzag" src="/assets/zigzag.svg" alt="" />
        <img className="hero-ring" src="/assets/ring-blue.svg" alt="" />
        <div className="hero-copy">
          <span className="kicker">دليلك إلى حكاياتٍ لم تُروَ بعد</span>
          <h1>ما لا تعرفه<br /><em>عن المدينة</em></h1>
          <p>اكتشف حكايات المدينة وتفاصيلها</p>
          <div className="hero-meta"><span><MapPin size={14} /> المدينة المنورة</span></div>
        </div>
        <img className="hero-palm" src="/assets/palm-rock.svg" alt="" />
      </header>

      <section className="discover-section content-width">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ابدأ من هنا</span>
            <h2>ماذا تودّ أن تكتشف؟</h2>
          </div>
          <img src="/assets/palm-badge.svg" alt="" />
        </div>
        <div className="category-grid">
          {categories.map((category, index) => (
            <button
              key={category.id}
              className="category-card"
              style={{ "--accent": category.color } as React.CSSProperties}
              onClick={() => navigate({ kind: "category", category: category.id })}
            >
              <img src={category.image} alt="" />
              <span className="category-shade" />
              <span className="category-number">0{index + 1}</span>
              <span className="category-copy">
                <small>{category.eyebrow}</small>
                <strong>{category.title}</strong>
                {!category.verified && <i>صورة استكشافية</i>}
              </span>
              <span className="category-arrow"><ArrowLeft size={20} /></span>
            </button>
          ))}
        </div>
      </section>
      <section className="quote-card content-width">
        <img src="/assets/brown-chain.svg" alt="" />
        <div>
          <BookOpenText size={22} />
          <p>لكل مكانٍ في المدينة طبقةٌ أخرى من الحكاية.</p>
          <span>نموذج بصري أولي — المحتوى التاريخي قيد التوثيق</span>
        </div>
      </section>
    </main>
  );
}

function CategoryPage({
  category,
  navigate,
  back,
}: {
  category: Category;
  navigate: (page: Page) => void;
  back: () => void;
}) {
  return (
    <main className="page inner-page">
      <section className="category-hero" style={{ "--accent": category.color } as React.CSSProperties}>
        <img src={category.image} alt="" className="category-hero-image" />
        <span className="category-hero-overlay" />
        <TopBack back={back} />
        <div className="category-hero-copy">
          <span>{category.eyebrow}</span>
          <h1>{category.title}</h1>
          <p>مجموعة أولية من المواقع، صُمّمت لتتوسع عند إضافة المحتوى الموثّق.</p>
        </div>
        <img src="/assets/ring-soft.svg" className="category-ornament" alt="" />
      </section>
      <section className="locations-section content-width">
        <div className="section-heading compact">
          <div>
            <span className="eyebrow">أماكن مختارة</span>
            <h2>اكتشف الحكاية من موقعها</h2>
          </div>
          <span className="count">{category.locations.length.toString().padStart(2, "0")}</span>
        </div>
        <div className="location-grid">
          {category.locations.map((location, index) => (
            <button
              className="location-card"
              key={location.name}
              onClick={() => navigate({ kind: "detail", location: location.name, category: category.id })}
            >
              <span className="location-image">
                <img src={location.image} alt="" />
                <i>0{index + 1}</i>
              </span>
              <span className="location-copy">
                <small>{category.title}</small>
                <strong>{location.name}</strong>
                <p>{location.note}</p>
                <b>اكتشف المكان <ArrowLeft size={16} /></b>
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function DetailPage({
  category,
  location,
  navigate,
  back,
}: {
  category: Category;
  location: Category["locations"][number];
  navigate: (page: Page) => void;
  back: () => void;
}) {
  return (
    <main className="page detail-page">
      <section className="detail-cover">
        <img src={location.image} alt="" />
        <span />
        <TopBack back={back} light />
        <div className="detail-title">
          <small>{category.title}</small>
          <h1>{location.name}</h1>
          <p>مقدمة قصيرة عن المكان ستُراجع وتُستبدل بمحتوى موثّق.</p>
        </div>
      </section>
      <div className="detail-body content-width">
        <article className="story-panel">
          <div className="story-index">01</div>
          <div>
            <span className="eyebrow">الحكاية الرئيسية</span>
            <h2>هنا تبدأ قصة المكان</h2>
            <p>
              هذا نص تجريبي يوضّح شكل القراءة داخل التطبيق. سيتم إدراج السرد التاريخي بعد مراجعته،
              من دون اختلاق تفاصيل أو نسب معلومات غير موثّقة إلى الموقع.
            </p>
            <div className="source-note"><BookOpenText size={18} /> المحتوى التاريخي قيد التوثيق والمراجعة</div>
          </div>
        </article>
        <section className="facts-layout">
          <div className="fact-intro">
            <img src="/assets/ring.svg" alt="" />
            <span className="eyebrow">تفاصيل إضافية</span>
            <h2>حقائق سريعة</h2>
          </div>
          <div className="facts">
            {["الفترة التاريخية", "السياق الجغرافي", "حالة المصدر"].map((label, index) => (
              <div key={label}>
                <span>0{index + 1}</span>
                <p>{label}</p>
                <strong>بيانات قيد الإضافة</strong>
              </div>
            ))}
          </div>
        </section>
        <section className="sources-panel">
          <span className="eyebrow">المصادر والمراجع</span>
          <h2>مساحة شفافة للمعلومة</h2>
          <p>ستظهر هنا المراجع المعتمدة وروابطها بعد اكتمال مراجعة المحتوى.</p>
          <button onClick={() => navigate({ kind: "chat", context: location.name })}>
            <Bot size={20} /> اسأل راوي عن هذا المكان <ArrowLeft size={18} />
          </button>
        </section>
        <section className="nearby">
          <span className="eyebrow">قريب منك</span>
          <h2>أكمل رحلة الاكتشاف</h2>
          <div className="nearby-row">
            {category.locations
              .filter((item) => item.name !== location.name)
              .slice(0, 2)
              .map((item) => (
                <button key={item.name} onClick={() => navigate({ kind: "detail", location: item.name, category: category.id })}>
                  <img src={item.image} alt="" />
                  <span><small>{category.title}</small><strong>{item.name}</strong></span>
                </button>
              ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function MapPage({ navigate }: { navigate: (page: Page) => void }) {
  const pins = [
    { category: categories[0], location: categories[0].locations[0], x: 70, y: 31 },
    { category: categories[1], location: categories[1].locations[0], x: 27, y: 23 },
    { category: categories[2], location: categories[2].locations[0], x: 38, y: 66 },
    { category: categories[3], location: categories[3].locations[0], x: 73, y: 73 },
  ];
  const [selected, setSelected] = useState(pins[0]);
  return (
    <main className="page map-page">
      <header className="simple-header content-width">
        <div>
          <span className="eyebrow">استكشف بصريًا</span>
          <h1>خريطة المدينة</h1>
          <p>مواضع توضيحية مؤقتة — لا تمثّل إحداثيات جغرافية دقيقة.</p>
        </div>
        <img src="/assets/amber-arc.svg" alt="" />
      </header>
      <section className="map-stage content-width">
        <div className="map-placeholder">
          <div className="map-label">
            <Map size={25} />
            <strong>مساحة الخريطة</strong>
            <span>بانتظار أصل الخريطة المورّد</span>
          </div>
          <img src="/assets/rocks.svg" className="map-rocks" alt="" />
          <img src="/assets/zigzag.svg" className="map-zigzag" alt="" />
          {pins.map((pin) => (
            <button
              key={pin.category.id}
              className={`map-pin ${selected.category.id === pin.category.id ? "active" : ""}`}
              style={{ left: `${pin.x}%`, top: `${pin.y}%`, "--pin": pin.category.color } as React.CSSProperties}
              onClick={() => setSelected(pin)}
              aria-label={pin.location.name}
            >
              <MapPin size={25} fill="currentColor" />
            </button>
          ))}
        </div>
        <div className="map-preview">
          <img src={selected.location.image} alt="" />
          <div>
            <small>{selected.category.title}</small>
            <h2>{selected.location.name}</h2>
            <p>موضع توضيحي في النسخة الأولية.</p>
            <button onClick={() => navigate({ kind: "detail", category: selected.category.id, location: selected.location.name })}>
              اكتشف القصة <ArrowLeft size={17} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

function ChatPage({ context }: { context?: string }) {
  const [messages, setMessages] = useState<{ from: "bot" | "user"; text: string }[]>([
    {
      from: "bot",
      text: context
        ? `مرحبًا، أنا راوي. هل تعلم أن لـ «${context}» قصة تستحق الاكتشاف؟`
        : "مرحبًا، أنا راوي. هل تعلم أن لهذا المكان قصة تستحق الاكتشاف؟",
    },
  ]);
  const response = useMemo(
    () =>
      context
        ? `سأضع «${context}» في سياق الحكاية، لكن هذه النسخة التجريبية لا تعرض معلومات تاريخية قبل توثيقها.`
        : "هذه إجابة نموذجية للعرض. سيُضاف المحتوى الموثّق والمصادر في النسخة التالية.",
    [context],
  );
  const ask = (question: string) =>
    setMessages((old) => [...old, { from: "user", text: question }, { from: "bot", text: response }]);

  return (
    <main className="page chat-page">
      <header className="chat-header">
        <img src="/assets/palm-badge.svg" alt="" />
        <div><small>مرافقك في الاكتشاف</small><h1>راوي</h1></div>
        <span className="online"><i /> متصل</span>
      </header>
      <section className="chat-window content-width">
        <div className="conversation">
          <div className="context-chip"><Compass size={16} /> {context ?? "استكشاف عام"}</div>
          {messages.map((message, index) => (
            <div className={`message ${message.from}`} key={`${message.text}-${index}`}>
              {message.from === "bot" && <span className="bot-mark"><Bot size={17} /></span>}
              <p>{message.text}</p>
            </div>
          ))}
        </div>
        <div className="suggestions">
          <span>أسئلة مقترحة</span>
          <div>
            {suggestions.map((question) => (
              <button key={question} onClick={() => ask(question)}>{question}</button>
            ))}
          </div>
        </div>
        <div className="chat-input">
          <input aria-label="اكتب سؤالك" placeholder="اختر سؤالًا مقترحًا..." disabled />
          <button aria-label="إرسال" disabled><Send size={18} /></button>
        </div>
        <p className="prototype-note">راوي في هذه النسخة يستخدم محادثات محددة مسبقًا.</p>
      </section>
    </main>
  );
}

function TopBack({ back, light = false }: { back: () => void; light?: boolean }) {
  return (
    <button className={`back-button ${light ? "light" : ""}`} onClick={back}>
      <ArrowRight size={19} /> رجوع
    </button>
  );
}

function BottomNav({ active, navigate }: { active: string; navigate: (page: Page) => void }) {
  const items = [
    { id: "home", label: "الرئيسية", icon: Home, page: { kind: "home" as const } },
    { id: "map", label: "خريطة المدينة", icon: Map, page: { kind: "map" as const } },
    { id: "chat", label: "راوي", icon: MessageCircle, page: { kind: "chat" as const } },
  ];
  return (
    <nav className="bottom-nav" aria-label="التنقل الرئيسي">
      {items.map((item) => (
        <button key={item.id} className={active === item.id ? "active" : ""} onClick={() => navigate(item.page)}>
          <item.icon size={21} strokeWidth={1.8} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

export default App;
