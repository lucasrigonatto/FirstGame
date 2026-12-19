import "./style.css";
import { startGame } from "./scene.ts";

const root = document.querySelector<HTMLDivElement>("#game");
if (!root) {
  throw new Error("Elemento #game nao encontrado");
}

startGame(root);
