export type DialogScript = {
  id: string;
  name: string;
  lines: string[];
  repeat: string[];
};

export const DIALOGS: Record<string, DialogScript> = {
  "elder-rowan": {
    id: "elder-rowan",
    name: "Elder Rowan",
    lines: [
      "Welcome to Havenbrook, traveler. You arrived with the morning wind.",
      "Long ago, riders of a northern kingdom bonded with dragons and kept the high passes.",
      "That bond broke. A quiet shadow has begun to move again beyond the old roads.",
      "Wolves have taken the north cave. Stay on the mountain path and do not linger at the den.",
      "Click the ground to walk. The yellow line shows the path you chose.",
      "Click a creature to fight it. Click a person, like me, to speak.",
      "WASD also moves you. The mouse wheel zooms the view.",
      "Press K to read your skills. Press I to open your pack.",
      "In the field you can chop pines, fish the water, and mine the cliff veins.",
      "Eat cooked fish to recover over time. Potions heal at once.",
      "When you are ready, take the south gate. The field is waiting.",
    ],
    repeat: [
      "Controls: click the ground or use WASD to walk. The mouse wheel zooms.",
      "I opens inventory. C opens equipment. K opens skills. Hotbar 5 to 8 uses items.",
      "Talk to Pim or Lila for shops. The bank chest is by the market.",
      "The south gate is still open. Walk, fight, gather, and come back if the road feels long.",
    ],
  },
  mira: {
    id: "mira",
    name: "Mira",
    lines: [
      "The inn keeps a warm hearth for anyone who returns from the field.",
      "Rest if you can. The road south is not empty.",
      "If you bring cooked fish later, the common room will smell like a feast.",
    ],
    repeat: [
      "The hearth is still warm.",
      "Come in when the field has taken enough from you.",
    ],
  },
  torren: {
    id: "torren",
    name: "Torren",
    lines: [
      "Bring me metal and I will shape it.",
      "A blade can be raised from +0 to +15, if your nerve holds.",
      "The forge stays lit. Come back when you have ore.",
    ],
    repeat: [
      "The forge is hot.",
      "Enhancement is patient work. Do not rush a +15.",
    ],
  },
  lila: {
    id: "lila",
    name: "Lila",
    lines: [
      "Fresh goods, fair weight. I sell gathering tools and buy what the field gives you.",
      "Logs, fish, ore. Bring them when your pack is heavy.",
    ],
    repeat: [
      "My stall is open. Tools on the left, field goods if you need them.",
    ],
  },
  pim: {
    id: "pim",
    name: "Pim",
    lines: [
      "I sell what travelers forget to carry: blades, shields, and a quick potion.",
      "Look over the combat goods. Gold first, then the pack.",
    ],
    repeat: [
      "Combat goods, same as before. Pick what you need.",
    ],
  },
  "guard-bren": {
    id: "guard-bren",
    name: "Guard Bren",
    lines: [
      "The south field is not safe.",
      "Small marsh-born things hop the grass beyond the gate.",
      "The north mountains are worse. Grey wolves hunt near the den.",
      "Keep your weapon ready once you pass me.",
    ],
    repeat: [
      "Watch the field.",
      "Murklets bite if you stand still.",
    ],
  },
  "baker-sefa": {
    id: "baker-sefa",
    name: "Baker Sefa",
    lines: [
      "Warm bread, if the oven holds.",
      "The plaza smells better when the morning loaves come out.",
    ],
    repeat: ["The oven is still hot.", "Come back when the next tray is ready."],
  },
  "stable-hand-oren": {
    id: "stable-hand-oren",
    name: "Stable Hand Oren",
    lines: [
      "Hay is dry and the fence is mended.",
      "If you need a quiet corner, the stable stays open.",
    ],
    repeat: ["The horses are settled.", "Mind the hay cart."],
  },
  "keeper-hilda": {
    id: "keeper-hilda",
    name: "Keeper Hilda",
    lines: [
      "The hall is open to anyone who walks in quietly.",
      "Light the candles if the road has been long.",
    ],
    repeat: ["The hall stays quiet.", "Rest a moment before the gate."],
  },
  pip: {
    id: "pip",
    name: "Pip",
    lines: [
      "I can run the plaza faster than anyone.",
      "The fountain is the best place to stop.",
    ],
    repeat: ["Watch me turn the corner.", "Do not tell Rowan I skipped the well."],
  },
};

export type DialogHandle = {
  open: (script: DialogScript, firstTalk: boolean) => void;
  close: () => void;
  isOpen: () => boolean;
  advance: () => void;
  onClosed: (handler: (id: string, completed: boolean) => void) => void;
};

export function createDialog(root: HTMLElement): DialogHandle {
  const box = document.createElement("div");
  box.className = "dialog-box hidden";
  box.innerHTML = `
    <div class="dialog-portrait">?</div>
    <div class="dialog-body">
      <strong class="dialog-name"></strong>
      <p class="dialog-text"></p>
      <button class="dialog-continue" type="button">Continue</button>
    </div>
  `;
  root.appendChild(box);

  const portrait = box.querySelector(".dialog-portrait");
  const nameEl = box.querySelector(".dialog-name");
  const textEl = box.querySelector(".dialog-text");
  const continueBtn = box.querySelector(".dialog-continue");

  let script: DialogScript | null = null;
  let lines: string[] = [];
  let index = 0;
  let shown = "";
  let typing = false;
  let timer = 0;
  let closedHandler: ((id: string, completed: boolean) => void) | null = null;

  const render = (): void => {
    if (textEl) {
      textEl.textContent = shown;
    }
  };

  const startLine = (): void => {
    shown = "";
    typing = true;
    window.clearInterval(timer);
    const full = lines[index] ?? "";
    timer = window.setInterval(() => {
      shown = full.slice(0, shown.length + 1);
      render();
      if (shown.length >= full.length) {
        typing = false;
        window.clearInterval(timer);
      }
    }, 18);
  };

  const close = (completed: boolean): void => {
    if (!script) {
      return;
    }
    const id = script.id;
    script = null;
    box.classList.add("hidden");
    window.clearInterval(timer);
    closedHandler?.(id, completed);
  };

  const advance = (): void => {
    if (!script) {
      return;
    }
    if (typing) {
      shown = lines[index] ?? "";
      typing = false;
      window.clearInterval(timer);
      render();
      return;
    }
    index += 1;
    if (index >= lines.length) {
      close(true);
      return;
    }
    startLine();
  };

  continueBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    advance();
  });
  box.addEventListener("click", () => advance());

  return {
    open: (next, firstTalk) => {
      script = next;
      lines = firstTalk ? next.lines : next.repeat;
      index = 0;
      box.classList.remove("hidden");
      if (portrait) {
        portrait.textContent = next.name.slice(0, 1);
      }
      if (nameEl) {
        nameEl.textContent = next.name;
      }
      startLine();
    },
    close: () => close(false),
    isOpen: () => script !== null,
    advance,
    onClosed: (handler) => {
      closedHandler = handler;
    },
  };
}
