import Image from 'next/image'

// Üst çubuktaki küçük ikon (admin.components.graphics.Icon). Payload bunu 18x18 px
// (mobilde 16x16) bir alana yerleştirir; zemin logo ile aynı lacivert (stil: custom.scss → .pair-icon).
export const Icon = () => (
  <div className="pair-icon">
    <Image src="/logo.png" alt="PAIR" width={512} height={512} />
  </div>
)
