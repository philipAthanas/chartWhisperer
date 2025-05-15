import dayjs from "dayjs";

export function isRealTrade(t) {
  return (
    t &&
    (t.type === "buy" || t.type === "sell") &&
    t.status === "closed" &&
    !!t.exitTime &&
    dayjs(t.exitTime).isValid()
  );
}
