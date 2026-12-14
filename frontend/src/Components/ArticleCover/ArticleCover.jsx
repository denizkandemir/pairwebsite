// Yazı kapağı: yazının videosu varsa sessiz, döngüdeki video; yoksa görsel gösterilir.
// Video yüklenene kadar (ve SEO/paylaşım için) article.image kapak karesi olarak kullanılır.
const ArticleCover = ({ article, className, priority = false }) => {
    if (article.video) {
        return (
            <video
                className={className}
                src={article.video}
                poster={article.image}
                autoPlay
                muted
                loop
                playsInline
                preload={priority ? "auto" : "metadata"}
                aria-label={article.title}
            />
        );
    }

    return (
        <img
            src={article.image}
            alt={article.title}
            className={className}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : undefined}
            decoding="async"
        />
    );
};

export default ArticleCover;
