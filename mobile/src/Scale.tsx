const at = (value: number) => (100 * (Math.min(1000, Math.max(200, value)) - 200)) / 800;

/** A score on Inep's ruler, from 200 to 1000, with its margin of error. */
export function Scale({ value, error = 0 }: { value?: number; error?: number }) {
  const left = at((value ?? 0) - error);
  return (
    <view className="scale">
      <view className="scale-line" />
      {value !== undefined && error > 0 && (
        <view className="scale-margin" style={{ left: `${left}%`, width: `${at(value + error) - left}%` }} />
      )}
      {value !== undefined && <view className="scale-mark" style={{ left: `${at(value)}%` }} />}
    </view>
  );
}

export function Axis() {
  return (
    <view className="axis">
      {[200, 400, 600, 800, 1000].map((v) => (
        <text key={v} className="axis-text">{`${v}`}</text>
      ))}
    </view>
  );
}
