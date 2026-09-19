export function openPrintWindow(html: string) {
  const win = window.open("", "_blank", "width=1000,height=800");

  if (!win) {
    throw new Error("POPUP_BLOCKED");
  }

  win.document.open();
  win.document.write(html);
  win.document.close();

  const triggerPrint = () => {
    try {
      win.focus();
      win.print();
    } catch (e) {
      console.error("[print] error:", e);
    }
  };

  if (win.document.readyState === "complete") {
    setTimeout(triggerPrint, 300);
  } else {
    win.onload = () => setTimeout(triggerPrint, 300);
  }

  setTimeout(() => {
    if (!win.closed) win.close();
  }, 60000);
}