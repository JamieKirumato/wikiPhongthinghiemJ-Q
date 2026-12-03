export type Pot = { id: 'A' | 'B'; seeded: boolean; moisture: number; health: number; germination: number; growth: number; water: number; wateredToday: number; light: number; harvested: boolean };
export type Garden = { day: number; pots: Pot[] };
export const STAGES = ['Hạt giống', 'Nảy mầm', 'Cây con', 'Lớn lên', 'Ra hoa', 'Có quả'];
const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n));
export const createGarden = (): Garden => ({ day: 0, pots: ['A', 'B'].map(id => ({ id: id as 'A' | 'B', seeded: false, moisture: 35, health: 100, germination: 0, growth: 0, water: 0, wateredToday: 0, light: 6, harvested: false })) });
export const WATER_TOOLS = [
  { id: 'mist', name: 'Bình xịt', amount: 10, description: 'Tia sương nhỏ', icon: 'spray' },
  { id: 'cup', name: 'Ca tưới', amount: 30, description: 'Dòng nước nhỏ', icon: 'cup' },
  { id: 'can', name: 'Bình hoa sen', amount: 60, description: 'Nhiều tia nước', icon: 'can' },
  { id: 'hose', name: 'Vòi tưới', amount: 120, description: 'Dòng nước mạnh', icon: 'hose' },
] as const;
export type WaterTool = typeof WATER_TOOLS[number];
export function waterPot(pot: Pot, amount: number, repeat: boolean): Pot {
  if (!pot.seeded || pot.harvested || pot.health === 0 || !Number.isFinite(amount) || amount <= 0) return pot;
  const wateredToday = pot.wateredToday + amount;
  return { ...pot, moisture: clamp(pot.moisture + amount * .4), wateredToday, water: repeat ? wateredToday : 0 };
}
export function stage(pot: Pot) {
  if (pot.germination < 4) return 0;
  if (pot.growth < .12) return 1;
  if (pot.growth < .3) return 2;
  if (pot.growth < .68) return 3;
  if (pot.growth < .9) return 4;
  return 5;
}
export function advanceDay(garden: Garden): Garden {
  if (!garden.pots.some(p => p.seeded) || garden.day >= 90) return garden;
  return { day: garden.day + 1, pots: garden.pots.map(pot => {
    if (!pot.seeded || pot.harvested || pot.health === 0) return pot;
    // Educational approximation: a fixed pot, draining substrate, 25 °C.
    // Moisture is a relative model value, not a soil instrument reading.
    // Water already applied by the learner on this day must not be applied twice.
    const moisture = clamp(pot.moisture + (pot.wateredToday > 0 ? 0 : pot.water * .4) - 24);
    const suitable = moisture >= 20 && moisture <= 85;
    const health = clamp(pot.health + (suitable ? 2 : -7));
    const germination = pot.germination + (suitable && health > 0 ? 1 : 0);
    // Germination uses seed reserves, independent of the light slider.
    const growth = clamp(pot.growth + (germination >= 4 && suitable && health > 0 ? .023 * Math.min(pot.light / 6, 1) * health / 100 : 0), 0, 1);
    return { ...pot, moisture, health, germination, growth, wateredToday: 0 };
  }) };
}
export function observation(pot: Pot) {
  if (!pot.seeded) return 'Đất đã sẵn sàng. Bạn muốn gieo hạt vào chậu này chứ?';
  if (pot.harvested) return 'Bạn đã thu hoạch quả đậu. Hạt giống cho mùa sau cần được để già và chín trên cây.';
  if (pot.health === 0) return 'Cây không còn phát triển trong mô hình. Hãy ghi lại điều kiện và thử một mùa mới.';
  if (pot.moisture < 20) return stage(pot) === 0 ? 'Đất đang khô, hạt chưa có đủ độ ẩm để tiếp tục nảy mầm.' : 'Đất đang khô. Lá rũ xuống và cây phát triển chậm lại.';
  if (pot.moisture > 85) return 'Đất sũng nước. Không khí trong đất giảm, hạt và rễ có thể bị tổn thương.';
  if (stage(pot) === 0) return 'Hạt đang hút nước. Hãy nhìn dưới đất và theo dõi những ngày tiếp theo.';
  if (pot.light < 4) return 'Chậu đang ở nơi ít ánh sáng. Hãy theo dõi sự phát triển sau vài ngày và so sánh với chậu còn lại.';
  return ['','Vỏ hạt tách ra, rễ mầm và chồi đã xuất hiện.','Lá đầu tiên mở ra. Rễ tiếp tục phát triển bên dưới đất.','Cây có thêm lá và cành. Bạn thấy gì khác so với những ngày đầu?','Hoa xuất hiện. Đậu cô ve có thể tự thụ phấn; sau thụ tinh, quả và hạt hình thành.','Quả đậu đã lớn! Quả non dùng để ăn; hạt làm giống cần tiếp tục trưởng thành.'][stage(pot)];
}
