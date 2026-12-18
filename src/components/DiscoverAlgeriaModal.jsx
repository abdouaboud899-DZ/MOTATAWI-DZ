const ALGERIA_DESTINATIONS = [
  {
    id: "ont-destinations",
    title: "الديوان الوطني للسياحة — الوجهات",
    region: "تراث وطني وعالمي",
    summary: "دليل وجهات يشمل قصبة الجزائر، تيبازة، تيمقاد، طاسيلي ناجر، وادي مزاب، جميلة، وقلعة بني حماد.",
    url: "https://ont.dz/ar/"
  },
  {
    id: "mfa-tourism",
    title: "وزارة الشؤون الخارجية — اكتشف الجزائر",
    region: "الصحراء، الساحل، والثقافة",
    summary: "تعريف بالسياحة الصحراوية والساحلية والثقافية والحموية والمواقع المصنفة ضمن التراث العالمي.",
    url: "https://www.mfa.gov.dz/ar/discover-algeria/tourism"
  },
  {
    id: "onth-observatory",
    title: "مرصد الوجهات السياحية الجزائرية",
    region: "من المتوسط إلى الجنوب الكبير",
    summary: "استعراض وجهات وهران، الجزائر، تيبازة، قسنطينة، وادي مزاب، طاسيلي ناجر، تيميمون، وجانت.",
    url: "https://www.onthdz.com/ar/"
  }
];

export default function DiscoverAlgeriaModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="اكتشف الجزائر"
    >
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-right shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <div>
            <h3 className="text-base font-bold text-gray-900">اكتشف الجزائر</h3>
            <p className="text-xs text-gray-600">
              وجهات ومصادر تعريفية رسمية للمواقع التراثية والطبيعية في الجزائر
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-semibold text-gray-700"
          >
            إغلاق
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {ALGERIA_DESTINATIONS.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-gray-200 bg-gray-50 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-gray-900">{item.title}</span>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  {item.region}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-700">
                {item.summary}
              </p>
              <div className="mt-3">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  فتح المصدر الخارجي
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}