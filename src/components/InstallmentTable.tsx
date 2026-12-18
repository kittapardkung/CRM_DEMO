import Link from 'next/link';
import type { Vehicle } from '@/lib/data/types';
import type { InstallmentInfo } from '@/lib/data/installments';

const baht = (n: number) => n.toLocaleString('en-US');

/**
 * ตารางผ่อน section for a model page — plain server-rendered tables so the
 * figures are in the HTML Google indexes (the "<model> ตารางผ่อน" queries).
 */
export default function InstallmentTable({ vehicle, info }: { vehicle: Vehicle; info: InstallmentInfo }) {
  const name = vehicle.name.replace(/^WULING\s+/i, '');
  return (
    <>
      <h2 style={{ fontSize: 'clamp(23px,3vw,32px)', margin: '0 0 var(--space-3)' }}>
        ตารางผ่อน WULING {name} ({info.asOf})
      </h2>
      <p style={{ margin: '0 0 var(--space-6)', maxWidth: '64ch', color: 'var(--color-neutral-800)' }}>
        ค่างวดต่อเดือน (บาท) แยกตามเงินดาวน์และจำนวนงวด จากตารางไฟแนนซ์ของ WULING CHONBURI
      </p>
      <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
        {info.plans.map((plan) => (
          <div key={plan.label}>
            <h3 style={{ fontSize: 20, margin: '0 0 4px' }}>
              {vehicle.shortName} {plan.label}
            </h3>
            <p style={{ margin: '0 0 var(--space-3)', fontSize: 15, color: 'var(--color-neutral-800)' }}>
              {plan.listPrice && plan.discount ? (
                <>
                  ราคา {baht(plan.listPrice)} บาท ส่วนลด {baht(plan.discount)} บาท คำนวณจากราคา{' '}
                  <strong className="tnum">{baht(plan.basePrice)} บาท</strong>
                </>
              ) : (
                <>
                  ราคา <strong className="tnum">{baht(plan.basePrice)} บาท</strong>
                </>
              )}
            </p>
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <table className="table tnum" style={{ minWidth: 520 }}>
                <thead>
                  <tr>
                    <th scope="col">ดาวน์</th>
                    <th scope="col">เงินดาวน์</th>
                    <th scope="col">ยอดจัด</th>
                    {plan.terms.map((t) => (
                      <th key={t} scope="col" style={{ textAlign: 'right' }}>
                        {t} งวด
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {plan.rows.map((r) => (
                    <tr key={`${r.downPct}-${r.down}`}>
                      <th scope="row" style={{ fontSize: 15, color: 'inherit' }}>
                        {r.downPct === null ? 'ดาวน์พิเศษ' : `${r.downPct}%`}
                      </th>
                      <td>{baht(r.down)}</td>
                      <td>{baht(r.financed)}</td>
                      {r.monthly.map((m, i) => (
                        <td key={plan.terms[i]} style={{ textAlign: 'right' }}>
                          <strong>{baht(m)}</strong>
                          {r.ratePct ? (
                            <span style={{ display: 'block', fontSize: 12, color: 'var(--color-neutral-600)' }}>
                              ดอกเบี้ย {r.ratePct[i]}%
                            </span>
                          ) : null}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
      <p style={{ margin: 'var(--space-4) 0 var(--space-4)', fontSize: 13, color: 'var(--color-neutral-600)', maxWidth: '72ch' }}>
        ตัวเลขเป็นค่างวดโดยประมาณ ณ {info.asOf} อัตราดอกเบี้ย เงื่อนไข และการอนุมัติขึ้นอยู่กับสถาบันการเงิน
        กรุณาสอบถามโปรโมชันล่าสุดกับฝ่ายขายก่อนตัดสินใจ
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
        <Link
          href={`/test-drive?model=${encodeURIComponent(vehicle.name)}&note=${encodeURIComponent('ขอตารางผ่อน ' + vehicle.name)}`}
          className="btn btn-primary"
        >
          ขอใบเสนอราคาและค่างวด
        </Link>
        <Link href={`/calculator?price=${info.plans[0].basePrice}`} className="btn btn-secondary">
          คำนวณค่างวดเอง
        </Link>
      </div>
    </>
  );
}
