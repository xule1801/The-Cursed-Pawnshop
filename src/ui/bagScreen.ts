import { BAG_GROUPS, BAG_SLOW, bagList, moveCursor, pinRelic, type BagGroup } from '../core/bag';
import { refineRelic } from '../core/state';
import type { RelicId } from '../core/types';
import { RELICS } from '../data/relics';
import { keyName, type Input } from '../engine/input';
import type { Game } from '../game/Game';
import { el, type MenuItem } from './menu';
import { confirm, menu, type Screen } from './screens';

const COLS = 5;
const QUICK = ['relic1', 'relic2', 'relic3'] as const;
/** Chỗ xem dở, để giữa trận mở lại là thấy ngay món vừa chọn. */
const last: { group: BagGroup; id: RelicId | null } = { group: 'tat-ca', id: null };

/** Túi chứa mọi tà vật đang giữ. Giữa trận thì chọn là dùng; lúc khác thì xếp phím tắt. */
export function bag(g: Game): Screen {
  const fighting = g.canUseRelic;
  const key = (a: Parameters<Input['codeOf']>[0]) => keyName(g.input.codeOf(a));
  const root = el('section', `panel bag${fighting ? ' fight' : ''}`);
  const tabs = el('div', 'bag-tabs');
  const grid = el('div', 'bag-grid');
  const info = el('div', 'bag-info');
  const foot = el('p', 'foot', `W A S D chọn · ${key('bag')} đổi nhóm · ${QUICK.map(key).join(' ')} gắn phím tắt · ${key('interact')} ${fighting ? 'dùng ngay' : 'xem thêm'} · ${key('relicBag')} đóng`);
  root.append(el('h2', '', `Túi tà vật (${g.state.relics.length})`), tabs, grid, info, foot);
  let list: RelicId[] = [];
  let at = 0;
  let cards: { root: HTMLElement; cool: HTMLElement }[] = [];

  const select = () => {
    cards.forEach((c, i) => {
      c.root.classList.toggle('on', i === at);
      c.root.setAttribute('aria-selected', String(i === at));
    });
    cards[at]?.root.scrollIntoView?.({ block: 'nearest' });
    const id = list[at];
    if (!id) { info.replaceChildren(el('p', '', g.state.relics.length ? 'Chưa có món nào thuộc nhóm này.' : 'Túi còn trống. Thu phục tà vật để có.')); return; }
    last.id = id;
    const r = RELICS[id];
    info.replaceChildren(el('h3', '', r.name), el('p', '', r.skill), el('p', 'dim', `Tốn ${r.mana} pháp lực · phản phệ +${r.backlash}% · hồi ${r.cooldown} giây`));
  };
  const draw = () => {
    list = bagList(g.state, last.group);
    at = Math.max(0, list.indexOf(last.id!));
    tabs.replaceChildren(...BAG_GROUPS.map((x) => el('span', x.id === last.group ? 'on' : '', `${x.name} ${bagList(g.state, x.id).length}`)));
    cards = list.map((id) => {
      const card = el('div', 'bag-card');
      card.setAttribute('role', 'option');
      const slot = g.state.loadout.relics.indexOf(id);
      const cool = el('i', 'cool');
      if (slot >= 0) card.append(el('kbd', '', key(QUICK[slot]!)));
      card.append(el('span', '', RELICS[id].name), cool);
      return { root: card, cool };
    });
    grid.replaceChildren(...cards.map((c) => c.root));
    select();
  };
  const pin = (slot: number, id: RelicId) => {
    const r = pinRelic(g.state, slot, id);
    if (!r.ok) { g.hud.toast(r.reason, 'bad'); return; }
    g.commit(r.state);
    g.audio.sfx('menu');
    const now = r.state.loadout.relics.indexOf(id);
    g.hud.toast(now >= 0 ? `${RELICS[id].name}: phím ${key(QUICK[now]!)}` : `Đã gỡ ${RELICS[id].name} khỏi phím tắt`, 'good');
  };
  /** Menu của một món khi không đấu. */
  const detail = (id: RelicId): Screen => {
    const r = RELICS[id];
    const back = () => { g.close(); draw(); };
    const mine = g.state.loadout.relics.indexOf(id);
    const items: MenuItem[] = QUICK.map((a, slot) => {
      const cur = g.state.loadout.relics[slot];
      return {
        label: slot === mine ? `Gỡ khỏi phím ${key(a)}` : `Gắn vào phím ${key(a)}`, note: cur && slot !== mine ? RELICS[cur].name : '',
        detail: 'Phím tắt dùng được ngay giữa trận. Món không gắn phím vẫn nằm trong túi.',
        action: () => { pin(slot, id); back(); },
      };
    });
    if (g.inShop) items.push({
      label: 'Luyện hóa', note: `+${r.refine} tu vi`, detail: 'Tà vật tan thành tu vi, mất vĩnh viễn, không chuộc lại được.',
      action: () => g.open(confirm(g, `Luyện hóa ${r.name}?`, `Nhận ${r.refine} tu vi. Tà vật biến mất vĩnh viễn, không chuộc lại được.`, 'Luyện hóa', () => {
        const done = refineRelic(g.state, id);
        if (done.ok) { g.commit(done.state); g.audio.sfx('khoa-bong'); g.hud.toast(`Tu vi +${r.refine}`, 'good'); g.refreshShop(); }
        g.close();
        g.replace(bag(g));
      })),
    });
    return menu(g, { title: r.name, intro: `${r.desc}\n${r.skill}`, items, onBack: back });
  };

  draw();
  return {
    root, pauses: !fighting, slow: BAG_SLOW,
    handle(input) {
      if (input.pressed('relicBag') || input.pressed('pause')) { g.audio.sfx('menu'); g.close(); return; }
      if (input.pressed('bag')) {
        last.group = BAG_GROUPS[(BAG_GROUPS.findIndex((x) => x.id === last.group) + 1) % BAG_GROUPS.length]!.id;
        g.audio.sfx('menu');
        draw();
      }
      const dir = input.pressed('up') || input.pressedCode('ArrowUp') ? 'up' : input.pressed('down') || input.pressedCode('ArrowDown') ? 'down'
        : input.pressed('left') || input.pressedCode('ArrowLeft') ? 'left' : input.pressed('right') || input.pressedCode('ArrowRight') ? 'right' : null;
      if (dir) { at = moveCursor(at, dir, list.length, COLS); g.audio.sfx('menu'); select(); }
      list.forEach((id, i) => {
        cards[i]!.cool.style.transform = `scaleY(${g.relicCooling(id)})`;
        cards[i]!.root.classList.toggle('wait', g.relicCooling(id) > 0);
      });
      const id = list[at];
      if (!id) return;
      const slot = QUICK.findIndex((a) => input.pressed(a));
      if (slot >= 0) { pin(slot, id); draw(); return; }
      if (!input.pressed('interact') && !input.pressed('confirm')) return;
      if (!fighting) { g.audio.sfx('menu'); g.open(detail(id)); return; }
      if (g.relicCooling(id) > 0) { g.audio.sfx('tu-choi'); g.hud.toast(`${RELICS[id].name} chưa hồi`, 'bad'); return; }
      g.close();
      g.useRelic(id);
    },
  };
}
