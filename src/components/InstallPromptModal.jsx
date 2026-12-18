import { useEffect, useState } from "react";

export default function InstallPromptModal() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showChoice, setShowChoice] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    if (isStandalone) return;

    const dismissed = sessionStorage.getItem("pwa_choice_dismissed") === "1";
    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(iosDevice);

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!dismissed) {
        setShowChoice(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    if (iosDevice && !dismissed) {
      setShowChoice(true);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      setShowChoice(false);
      return;
    }

    if (isIos) {
      alert("للتثبيت على iPhone: اضغط زر المشاركة (Share) ثم اختر Add to Home Screen.");
      setShowChoice(false);
    }
  };

  const handleBrowserClick = () => {
    sessionStorage.setItem("pwa_choice_dismissed", "1");
    setShowChoice(false);
  };

  if (!showChoice) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-right shadow-xl">
        <h3 className="text-base font-bold text-gray-900">
          كيف تفضل متابعة متطوع DZ؟
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          يمكنك تثبيت التطبيق للوصول السريع من الشاشة أو المتابعة مباشرة داخل المتصفح.
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={handleInstallClick}
            className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            تثبيت التطبيق
          </button>
          <button
            type="button"
            onClick={handleBrowserClick}
            className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-800"
          >
            الفتح في المتصفح
          </button>
        </div>
      </div>
    </div>
  );
}