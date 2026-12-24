const ICON_PATHS = {
  plus: "M12 5v14M5 12h14",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  chart: "M4 20V10m6 10V4m6 16v-7m4 7H3",
  package: "M12 3 20 7.5v9L12 21l-8-4.5v-9L12 3Zm0 0v18m8-13.5L12 12 4 7.5",
  clock: "M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  checkCircle: "m8.5 12.5 2.5 2.5 4.5-5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  xCircle: "M15 9l-6 6m0-6 6 6M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 9a7 7 0 0 0-14 0",
  calendar: "M7 4v3m10-3v3M4 9h16M6 6h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z",
  arrowLeft: "M19 12H5m0 0 6 6m-6-6 6-6",
  exit: "M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M14 8l4 4-4 4m4-4H9",
  shield: "M12 3 19 6v5c0 4.5-2.9 8-7 10-4.1-2-7-5.5-7-10V6l7-3Zm-3 9 2.2 2.2L15 10",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z",
  trend: "M4 17l6-6 4 4 6-8m0 0h-5m5 0v5",
  inbox: "M4 13h4l2 3h4l2-3h4M5.5 6h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5l2.5-7Z",
  lock: "M7 10V8a5 5 0 0 1 10 0v2M6 10h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z",
  check: "m5 13 4 4L19 7",
  close: "M6 6l12 12M18 6 6 18",
  send: "M4 12 20 4l-6 16-2.5-6.5L4 12Z",
  route: "M5 7a2 2 0 1 0 0 .01M19 17a2 2 0 1 0 0 .01M7 7h6a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8",
} as const;

export type PanelIconName = keyof typeof ICON_PATHS;

type PanelIconProps = {
  name: PanelIconName;
  className?: string;
};

export default function PanelIcon({
  name,
  className = "h-5 w-5",
}: PanelIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d={ICON_PATHS[name]}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
