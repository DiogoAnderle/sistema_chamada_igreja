import { useEffect, useMemo, useState } from "react";

const DISMISS_KEY = "pwa-install-dismissed";

function isAppInstalled() {
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

export default function PWAInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(() => isAppInstalled());
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(DISMISS_KEY) === "true"
  );

  const isIos = useMemo(() => {
    const ua = window.navigator.userAgent.toLowerCase();
    const appleDevice = /iphone|ipad|ipod/.test(ua);
    const safari = /safari/.test(ua) && !/crios|fxios|edgios/.test(ua);

    return appleDevice && safari;
  }, []);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
      setDismissed(false);
    };

    const handleInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      localStorage.removeItem(DISMISS_KEY);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  if (installed || dismissed || (!installPrompt && !isIos)) {
    return null;
  }

  const install = async () => {
    if (!installPrompt) {
      return;
    }

    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "true");
    setDismissed(true);
  };

  return (
    <div className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-md rounded-lg border border-blue-100 bg-white p-4 text-gray-800 shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">Instalar aplicativo</p>
          <p className="mt-1 text-sm text-gray-600">
            Use o sistema em tela cheia, com acesso rapido pela tela inicial.
          </p>
        </div>

        <button
          type="button"
          aria-label="Fechar aviso de instalacao"
          className="rounded px-2 py-1 text-xl leading-none text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          onClick={dismiss}
        >
          x
        </button>
      </div>

      {isIos ? (
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-gray-700">
          <li>Abra este sistema no Safari.</li>
          <li>Toque em Compartilhar.</li>
          <li>Escolha Adicionar a Tela de Inicio.</li>
        </ol>
      ) : (
        <button
          type="button"
          className="mt-4 w-full rounded bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700"
          onClick={install}
        >
          Instalar agora
        </button>
      )}
    </div>
  );
}
