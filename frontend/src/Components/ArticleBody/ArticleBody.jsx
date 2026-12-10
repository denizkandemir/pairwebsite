import "./ArticleBody.scss";

// Blok tabanlı makale içeriğini (scripts/pdf-to-json.mjs çıktısı) HTML'e çevirir.
// Desteklenen tipler: heading, paragraph, list, quote, references
const ArticleBody = ({ blocks }) => {
    if (!blocks?.length) return null;

    return (
        <div className="article-body">
            {blocks.map((block, index) => {
                switch (block.type) {
                    case "heading":
                        // Sayfada h1 makale başlığı olduğu için en üst seviye h2
                        return block.level >= 3
                            ? <h3 key={index} className="article-body-h3">{block.text}</h3>
                            : <h2 key={index} className="article-body-h2">{block.text}</h2>;

                    case "paragraph":
                        return <p key={index} className="article-body-p">{block.text}</p>;

                    case "list": {
                        const ListTag = block.ordered ? "ol" : "ul";
                        return (
                            <ListTag key={index} className="article-body-list">
                                {block.items.map((item, i) => <li key={i}>{item}</li>)}
                            </ListTag>
                        );
                    }

                    case "quote":
                        return <blockquote key={index} className="article-body-quote">{block.text}</blockquote>;

                    case "references":
                        return (
                            <section key={index} className="article-body-references" aria-labelledby="article-references-title">
                                <h2 id="article-references-title" className="article-body-h2">References</h2>
                                <ol>
                                    {block.items.map((item, i) => <li key={i}>{item}</li>)}
                                </ol>
                            </section>
                        );

                    default:
                        return null;
                }
            })}
        </div>
    );
};

export default ArticleBody;
