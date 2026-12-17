import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import ClothingArt from './ClothingArt'
import { products } from '../data/products'
import type { CartItem } from '../data/cart'

// رقم واتساب المحل - غيّره للرقم الحقيقي قبل النشر
const SHOP_WHATSAPP = '201000000000'

const CUSTOMER_KEY = 'lebsak-customer'
const COUPON_KEY = 'lebsak-coupon'
const FREE_DELIVERY_FROM = 1500
const DELIVERY_FEE = 60

type CouponCode = 'LEBSAK10' | 'FREESHIP'

function loadCoupon(): CouponCode | null {
  try {
    const raw = window.localStorage.getItem(COUPON_KEY)
    if (!raw) return null
    const code = raw.trim().toUpperCase()
    return code === 'LEBSAK10' || code === 'FREESHIP' ? code : null
  } catch {
    return null
  }
}

const GOVERNORATES = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'القليوبية',
  'المنصورة',
  'طنطا',
  'أسيوط',
  'أخرى',
]

interface Customer {
  name: string
  phone: string
  governorate: string
  address: string
  notes: string
}

type CustomerErrors = Partial<Record<'name' | 'phone' | 'governorate' | 'address', string>>

function loadCustomer(): Customer {
  const empty: Customer = { name: '', phone: '', governorate: '', address: '', notes: '' }
  try {
    const raw = window.localStorage.getItem(CUSTOMER_KEY)
    if (!raw) return empty
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return empty
    const saved = parsed as Partial<Record<keyof Customer, unknown>>
    return {
      name: typeof saved.name === 'string' ? saved.name : '',
      phone: typeof saved.phone === 'string' ? saved.phone : '',
      governorate: typeof saved.governorate === 'string' ? saved.governorate : '',
      address: typeof saved.address === 'string' ? saved.address : '',
      notes: typeof saved.notes === 'string' ? saved.notes : '',
    }
  } catch {
    return empty
  }
}

interface CartPageProps {
  items: CartItem[]
  onBack: () => void
  onContinue: () => void
  onUpdateQty: (item: CartItem, qty: number) => void
  onRemove: (item: CartItem) => void
  onClear: () => void
}

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 6h16M9.5 6V4h5v2M6.5 6l1 14h9l1-14M10 11v5.5M14 11v5.5"
        stroke="#B3261E"
        strokeWidth="1.8"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  )
}

function CashIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="6" width="19" height="12" stroke="#66605A" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="3" stroke="#66605A" strokeWidth="1.6" />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  )
}

export default function CartPage({ items, onBack, onContinue, onUpdateQty, onRemove, onClear }: CartPageProps) {
  const [customer, setCustomer] = useState<Customer>(loadCustomer)
  const [errors, setErrors] = useState<CustomerErrors>({})
  const [orderDone, setOrderDone] = useState(false)
  const [coupon, setCoupon] = useState<CouponCode | null>(loadCoupon)
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState<string | null>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const governorateRef = useRef<HTMLSelectElement>(null)
  const addressRef = useRef<HTMLInputElement>(null)

  const lines = useMemo(
    () =>
      items.flatMap((item) => {
        const product = products.find((p) => p.id === item.productId)
        if (!product) return []
        const color = product.colors.find((c) => c.name === item.colorName)
        return [
          {
            item,
            product,
            hex: color ? color.hex : product.fill,
            lineTotal: product.price * item.qty,
          },
        ]
      }),
    [items],
  )

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const activeCoupon = lines.length === 0 ? null : coupon
  const discount = activeCoupon === 'LEBSAK10' ? Math.round(subtotal * 0.1) : 0
  const afterDiscount = subtotal - discount
  const freeShipCoupon = activeCoupon === 'FREESHIP'
  const freeDelivery = freeShipCoupon || afterDiscount >= FREE_DELIVERY_FROM
  const deliveryFee = subtotal === 0 || freeDelivery ? 0 : DELIVERY_FEE
  const total = afterDiscount + deliveryFee
  const remaining = FREE_DELIVERY_FROM - afterDiscount
  const progress = freeShipCoupon
    ? 100
    : Math.min(100, (afterDiscount / FREE_DELIVERY_FROM) * 100)

  useEffect(() => {
    try {
      if (activeCoupon) {
        window.localStorage.setItem(COUPON_KEY, activeCoupon)
      } else {
        window.localStorage.removeItem(COUPON_KEY)
      }
    } catch {
      // التخزين المحلي مش متاح، الكوبون هيكمل في الذاكرة بس
    }
  }, [activeCoupon])

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase()
    if (code === 'LEBSAK10' || code === 'FREESHIP') {
      setCoupon(code)
      setCouponInput('')
      setCouponError(null)
    } else {
      setCouponError('الكوبون ده مش صحيح')
    }
  }

  const removeCoupon = () => {
    setCoupon(null)
    setCouponError(null)
  }

  const updateField = (field: keyof Customer, value: string) => {
    setCustomer((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => {
      if (!(field in prev)) return prev
      const next = { ...prev }
      delete next[field as keyof CustomerErrors]
      return next
    })
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const trimmed: Customer = {
      name: customer.name.trim(),
      phone: customer.phone.trim(),
      governorate: customer.governorate.trim(),
      address: customer.address.trim(),
      notes: customer.notes.trim(),
    }

    const nextErrors: CustomerErrors = {}
    if (trimmed.name.length < 3) nextErrors.name = 'اكتب الاسم'
    if (!/^01[0125]\d{8}$/.test(trimmed.phone)) {
      nextErrors.phone = 'اكتب رقم موبايل مصري صحيح 11 رقم'
    }
    if (!trimmed.governorate) nextErrors.governorate = 'اختار المحافظة'
    if (trimmed.address.length < 8) nextErrors.address = 'اكتب العنوان بالتفصيل'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid =
        ('name' in nextErrors && nameRef.current) ||
        ('phone' in nextErrors && phoneRef.current) ||
        ('governorate' in nextErrors && governorateRef.current) ||
        ('address' in nextErrors && addressRef.current) ||
        null
      firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    try {
      window.localStorage.setItem(CUSTOMER_KEY, JSON.stringify(trimmed))
    } catch {
      // التخزين المحلي مش متاح، الطلب هيتبعت عادي
    }

    const itemLines = lines.map(
      (line, index) =>
        `${index + 1}) ${line.product.name} — اللون: ${line.item.colorName} — المقاس: ${line.item.size} — الكمية: ${line.item.qty} — ${line.lineTotal} ج.م`,
    )
    const customerLines = [
      `الاسم: ${trimmed.name}`,
      `الموبايل: ${trimmed.phone}`,
      `المحافظة: ${trimmed.governorate}`,
      `العنوان: ${trimmed.address}`,
      ...(trimmed.notes ? [`ملحوظات: ${trimmed.notes}`] : []),
    ]
    const message = [
      'طلب جديد من متجر لبسك',
      '----------------',
      ...itemLines,
      '----------------',
      `المجموع: ${subtotal} ج.م`,
      ...(activeCoupon === 'LEBSAK10' ? [`خصم الكوبون (LEBSAK10): -${discount} ج.م`] : []),
      freeDelivery ? 'التوصيل: مجاني' : `التوصيل: ${deliveryFee} ج.م`,
      `الإجمالي: ${total} ج.م`,
      '----------------',
      ...customerLines,
    ].join('\n')

    const url = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    setOrderDone(true)
    setCoupon(null)
    setCouponInput('')
    setCouponError(null)
    onClear()
  }

  if (orderDone) {
    return (
      <div className="shell cart-page order-success">
        <div className="success-check" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path d="M4.5 12.5l5 5L19.5 6.5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="square" strokeLinejoin="miter" />
          </svg>
        </div>
        <h1 className="success-title">طلبك جاهز</h1>
        <p className="success-text">فتحنا واتساب برسالة طلبك، دوس إرسال هناك عشان يوصلنا</p>
        <button type="button" className="cart-black-button" onClick={onContinue}>
          كمّل تسوق
        </button>
      </div>
    )
  }

  return (
    <div className="shell cart-page">
      <button type="button" className="back-button" onClick={onBack}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 12h17M14 5l7 7-7 7"
            stroke="#141414"
            strokeWidth="2"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
        رجوع
      </button>

      {lines.length === 0 ? (
        <div className="cart-empty">
          <svg width="96" height="96" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 8h14l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3L5 8Z"
              stroke="#CFC9C0"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10" stroke="#CFC9C0" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          <h1 className="cart-empty-title">شنطتك فاضية</h1>
          <p className="cart-empty-sub">لسه ما ضفتش حاجة</p>
          <button type="button" className="cart-black-button" onClick={onContinue}>
            تسوّق دلوقتي
          </button>
        </div>
      ) : (
        <>
          <h1 className="cart-title">الشنطة</h1>
          <div className="cart-layout">
            <section aria-label="محتويات الشنطة">
              <ul className="cart-list">
                {lines.map((line) => (
                  <li className="cart-row" key={`${line.item.productId}-${line.item.colorName}-${line.item.size}`}>
                    <div className="cart-thumb">
                      <ClothingArt type={line.product.type} fill={line.hex} className="cart-art" />
                    </div>
                    <div className="cart-row-info">
                      <p className="cart-item-name">{line.product.name}</p>
                      <p className="cart-item-meta">
                        اللون: {line.item.colorName} · المقاس: {line.item.size}
                      </p>
                      <p className="cart-unit-price">{line.product.price} ج.م</p>
                      <div className="cart-row-actions">
                        <div className="cart-stepper">
                          <button
                            type="button"
                            className="cart-qty-button"
                            aria-label={`نقّص كمية ${line.product.name}`}
                            disabled={line.item.qty <= 1}
                            onClick={() => onUpdateQty(line.item, line.item.qty - 1)}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path d="M4 12h16" stroke="#141414" strokeWidth="2" strokeLinecap="square" />
                            </svg>
                          </button>
                          <span className="cart-qty-value">{line.item.qty}</span>
                          <button
                            type="button"
                            className="cart-qty-button"
                            aria-label={`زوّد كمية ${line.product.name}`}
                            disabled={line.item.qty >= 9}
                            onClick={() => onUpdateQty(line.item, line.item.qty + 1)}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                              <path d="M12 4v16M4 12h16" stroke="#141414" strokeWidth="2" strokeLinecap="square" />
                            </svg>
                          </button>
                        </div>
                        <button
                          type="button"
                          className="cart-remove-button"
                          aria-label={`حذف ${line.product.name} من الشنطة`}
                          onClick={() => onRemove(line.item)}
                        >
                          <TrashIcon />
                          حذف
                        </button>
                        <p className="cart-line-total">{line.lineTotal} ج.م</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="cart-side">
              <div className="free-delivery">
                {freeShipCoupon ? (
                  <p className="free-delivery-text free">التوصيل مجاني بالكوبون</p>
                ) : freeDelivery ? (
                  <p className="free-delivery-text free">التوصيل مجاني</p>
                ) : (
                  <p className="free-delivery-text">ضيف بـ{remaining} ج.م كمان والتوصيل يبقى مجاني</p>
                )}
                <div
                  className="progress-track"
                  role="img"
                  aria-label={
                    freeShipCoupon
                      ? 'التوصيل مجاني بالكوبون'
                      : freeDelivery
                        ? 'التوصيل مجاني'
                        : `المجموع ${afterDiscount} من ${FREE_DELIVERY_FROM}`
                  }
                >
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="summary-box">
                <div className="coupon-section">
                  <label className="coupon-label" htmlFor="cart-coupon">
                    كوبون خصم
                  </label>
                  <div className="coupon-row">
                    <input
                      id="cart-coupon"
                      className="coupon-input"
                      type="text"
                      dir="ltr"
                      placeholder="اكتب الكوبون"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value)
                        setCouponError(null)
                      }}
                    />
                    <button type="button" className="coupon-apply" onClick={applyCoupon}>
                      تطبيق
                    </button>
                  </div>
                  {couponError && <p className="coupon-error">{couponError}</p>}
                  {activeCoupon && (
                    <div className="coupon-applied">
                      <span className="coupon-applied-text">اتطبق كوبون {activeCoupon}</span>
                      <button type="button" className="coupon-remove" onClick={removeCoupon}>
                        إلغاء
                      </button>
                    </div>
                  )}
                </div>

                <div className="summary-row">
                  <span>المجموع</span>
                  <span>{subtotal} ج.م</span>
                </div>
                {activeCoupon === 'LEBSAK10' && discount > 0 && (
                  <div className="summary-row coupon-discount-row">
                    <span>خصم الكوبون</span>
                    <span>-{discount} ج.م</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>التوصيل</span>
                  <span>{freeDelivery ? 'مجاني' : `${deliveryFee} ج.م`}</span>
                </div>
                <div className="summary-total">
                  <span>الإجمالي</span>
                  <span>{total} ج.م</span>
                </div>
              </div>

              <form className="delivery-form" onSubmit={handleSubmit} noValidate>
                <h2 className="delivery-heading">بيانات التوصيل</h2>

                <div className="form-field">
                  <label className="form-label" htmlFor="cart-name">
                    الاسم بالكامل
                  </label>
                  <input
                    ref={nameRef}
                    id="cart-name"
                    className={errors.name ? 'form-input input-error' : 'form-input'}
                    type="text"
                    value={customer.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    autoComplete="name"
                  />
                  {errors.name && <p className="field-error">{errors.name}</p>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="cart-phone">
                    رقم الموبايل
                  </label>
                  <input
                    ref={phoneRef}
                    id="cart-phone"
                    className={errors.phone ? 'form-input phone-input input-error' : 'form-input phone-input'}
                    type="tel"
                    inputMode="tel"
                    dir="ltr"
                    value={customer.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    autoComplete="tel"
                  />
                  {errors.phone && <p className="field-error">{errors.phone}</p>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="cart-governorate">
                    المحافظة
                  </label>
                  <select
                    ref={governorateRef}
                    id="cart-governorate"
                    className={errors.governorate ? 'form-input input-error' : 'form-input'}
                    value={customer.governorate}
                    onChange={(e) => updateField('governorate', e.target.value)}
                  >
                    <option value="">اختار المحافظة</option>
                    {GOVERNORATES.map((gov) => (
                      <option key={gov} value={gov}>
                        {gov}
                      </option>
                    ))}
                  </select>
                  {errors.governorate && <p className="field-error">{errors.governorate}</p>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="cart-address">
                    العنوان بالتفصيل
                  </label>
                  <input
                    ref={addressRef}
                    id="cart-address"
                    className={errors.address ? 'form-input input-error' : 'form-input'}
                    type="text"
                    placeholder="الشارع، العمارة، الشقة، علامة مميزة"
                    value={customer.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    autoComplete="street-address"
                  />
                  {errors.address && <p className="field-error">{errors.address}</p>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="cart-notes">
                    ملحوظات (اختياري)
                  </label>
                  <textarea
                    id="cart-notes"
                    className="form-textarea"
                    rows={3}
                    value={customer.notes}
                    onChange={(e) => updateField('notes', e.target.value)}
                  />
                </div>

                <p className="payment-note">
                  <CashIcon />
                  الدفع كاش عند الاستلام
                </p>

                <button type="submit" className="order-button">
                  <WhatsAppIcon />
                  ابعت الطلب واتساب
                </button>
              </form>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}
