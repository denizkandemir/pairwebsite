import Image from 'next/image'

// Giriş ekranındaki logo (admin.components.graphics.Logo).
// Logo açık yeşil ve şeffaf olduğu için açık temada kaybolur; bu yüzden her iki temada da
// lacivert, köşeleri yuvarlatılmış bir zemin içinde gösterilir (stil: custom.scss → .pair-logo).
export const Logo = () => (
  <div className="pair-logo">
    <Image src="/pairLogo.png" alt="PAIR Research Lab" width={1735} height={577} priority />
  </div>
)
