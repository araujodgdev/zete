import type { Block } from './bank.js';
import { plain, rich } from './rich.js';

const figures = 'https://gabarita-enem-2027.duskycinch128.chatgpt.site/figuras/';

export function Rich({ text, className }: { text?: string; className: string }) {
  return (
    <text className={className}>
      {rich(text).map((run, i) =>
        run.small ? (
          <text key={i} className="script">
            {run.text}
          </text>
        ) : (
          run.text
        ),
      )}
    </text>
  );
}

function Figure({ block, label }: { block: Block; label: string }) {
  const { width = 300, height = 200 } = block;
  return (
    <view className="figure" style={{ maxWidth: `${width + 24}px` }}>
      <image
        className="figure-image"
        style={{ aspectRatio: `${width}/${height}` }}
        mode="aspectFit"
        src={figures + block.src}
        accessibility-label={block.alt || label}
      />
    </view>
  );
}

/** A sideways scroller needs its height up front. A cell fits about 11 letters per line, so the longest one sets its row. */
const rowHeight = (row: string[]) => 22 + 20 * Math.max(...row.map((cell) => Math.ceil(plain(cell).length / 11) || 1));

function Table({ rows }: { rows: string[][] }) {
  const wide = rows[0].length > 3;
  const grid = (
    <view className={wide ? 'table wide' : 'table'}>
      {rows.map((row, i) => (
        <view key={i} className={i ? 'table-row divided' : 'table-row'}>
          {row.map((cell, j) => (
            <view key={j} className={wide ? 'cell fixed' : 'cell'}>
              <Rich text={cell} className={i ? 'cell-text' : 'cell-text head'} />
            </view>
          ))}
        </view>
      ))}
    </view>
  );
  if (!wide) return grid;
  return (
    <scroll-view
      className="table-scroll"
      scroll-orientation="horizontal"
      style={{ height: `${rows.reduce((sum, row) => sum + rowHeight(row), 0)}px` }}
    >
      {grid}
    </scroll-view>
  );
}

export function Content({ block, label }: { block: Block; label: string }) {
  if (block.src) return <Figure block={block} label={label} />;
  if (block.rows) return <Table rows={block.rows} />;
  if (block.items)
    return (
      <view className="list">
        {block.items.map((item, i) => (
          <view key={i} className="bullet">
            <view className="dot" />
            <Rich text={item} className="body" />
          </view>
        ))}
      </view>
    );
  return <Rich text={block.text} className={`body ${block.type ?? ''}`} />;
}
