import { useEffect } from "react";
import { Navigate } from "react-router-dom";

// Yönetim paneli ayrı bir uygulamada (Payload backend) çalışır.
// /admin veya /login'e gelen ziyaretçi oraya gönderilir; adres tanımlı değilse ana sayfaya döner.
const adminUrl = import.meta.env.VITE_ADMIN_URL;

const AdminRedirect = () => {

    useEffect(() => {
        if (adminUrl) {
            // replace: geri tuşu ziyaretçiyi tekrar bu yönlendirme sayfasına getirmesin
            window.location.replace(adminUrl);
        }
    }, []);

    if (!adminUrl) {
        return <Navigate to="/" replace />;
    }

    return null;
}

export default AdminRedirect;
