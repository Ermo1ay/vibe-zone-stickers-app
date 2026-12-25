const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  tg.setHeaderColor("#0b0c0f");
  tg.setBackgroundColor("#0b0c0f");
}

document.querySelectorAll("[data-action]").forEach(button => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;

    const messages = {
      create: "Опиши, какой стикер хочешь создать.",
      design: "Опиши персональный дизайн стикера.",
      catalog: "Каталог готовых наборов скоро откроется.",
      orders: "Здесь будет история твоих заказов.",
      export: "Выбери стикер для экспорта в PNG, WebP или ZIP.",
      help: "VIBE ZONE STICKERS — помощь и поддержка.",
      packs: "Выбери размер набора: 5, 15 или 30 стикеров."
    };

    const message = messages[action] || "Раздел готовится.";
    if (tg) {
      tg.sendData(JSON.stringify({action}));
    } else {
      alert(message);
    }
  });
});
