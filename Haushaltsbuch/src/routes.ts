import {
  Home24Regular,
  BuildingBank24Regular,
  ReceiptMoney24Regular,
  Tag24Regular,
  ArrowRepeatAll24Regular,
  DataBarVertical24Regular,
} from "@fluentui/react-icons";
import type { FluentIcon } from "@fluentui/react-icons";

export interface RouteDef {
  path: string;
  label: string;
  icon: FluentIcon;
}

export const routes: RouteDef[] = [
  { path: "/", label: "Übersicht", icon: Home24Regular },
  { path: "/konten", label: "Konten", icon: BuildingBank24Regular },
  { path: "/buchungen", label: "Buchungen", icon: ReceiptMoney24Regular },
  { path: "/kategorien", label: "Kategorien & Budgets", icon: Tag24Regular },
  {
    path: "/wiederkehrend",
    label: "Wiederkehrende Buchungen",
    icon: ArrowRepeatAll24Regular,
  },
  {
    path: "/auswertungen",
    label: "Auswertungen",
    icon: DataBarVertical24Regular,
  },
];
