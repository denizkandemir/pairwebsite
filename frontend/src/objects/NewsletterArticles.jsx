import articleImg1 from "/articleImg1.jpeg";
import article1 from "/article1.pdf";
import suggestionImg1 from "/suggestionImg1.jpeg";
import suggestion1 from "/suggestion1.pdf";
import articleImg2 from "/articleImg2.jpeg";
import article2 from "/article2.pdf";
import suggestionImg2 from "/suggestionImg2.jpeg";
import suggestion2 from "/suggestion2.pdf";
import suggestion3 from "/suggestion3.pdf";
import consensusCover from "/consensusCover.jpg";
import consensusCoverVideo from "/consensusCover.mp4";
import articleImg3 from "/articleImg3.jpeg";
import article3 from "/article3.pdf";

export const newsletterArticles = [
    {
        id: 1,
        category: "AI",
        readTime: "20 min read",
        title: "PAIR Research #1: AI & Psychology - The Baseline",
        datePublished: "2025-12-22",
        dateModified: "2025-12-22",
        shortDescription:
            "This first PAIR literature review explores how AI works, how it affects the human psyche, and how psychology can help us better understand increasingly influential intelligent systems.",
        texts: [
            {
                id: 1,
                text: "The field of AI research is a constantly evolving landscape. New models are released all the time, breaking milestones and changing what we think is possible to achieve with them."
            },
            {
                id: 2,
                text: "Through all of the chaos and sensationalism surrounding the subject, it is important to take a step back and ask: How does AI actually work? What are its impacts on the human psyche? And can psychology actually help us understand the workings of the machine? The first PAIR Literature Review aims to answer these exact questions. By establishing the baseline between psychology and AI research, it is our goal to help our readers better understand this increasingly complex and influential domain."
            },
    
        ],
        date: "12-22-2025",
        image: articleImg1,
        pdf: article1,
        isFeatured: false,
        authors: [
            { name: "PAIR Research Team", title: "" },
        ]
    },

    {
        id: 2,
        category: "AI in Psychotherapy",
        readTime: "25 min read",
        title: "PAIR Research #2: AI in Psychotherapy",
        datePublished: "2025-12-22",
        dateModified: "2025-12-22",
        shortDescription:
            "This second PAIR literature review explores one of today’s most urgent psychotherapy questions: can AI replace therapists? It examines the current relationship between artificial intelligence and psychotherapy by highlighting AI’s strengths, limits, and practical implications.",
        texts: [
            {
                id: 1,
                text: "In line with our recent conference, one of the most pressing questions for current practitioners and students of psychotherapy is: Can AI replace therapists?"
            },
            {
                id: 2,
                text: "The second release of the PAIR literature review aims to address exactly this issue, focusing on the current relationship between artificial intelligence and psychotherapy."
            },
            {
                id: 3,
                text: "By examining AI’s strengths, weaknesses, and our own reflections on the topic, we aim to offer a clear discussion of where psychotherapy currently stands in relation to rapidly developing intelligent systems."
            }
        ],
        date: "12-22-2025",
        image: articleImg2,
        pdf: article2,
        isFeatured: true,
        authors: [
            { name: "PAIR Research Team", title: "" },
        ]
    },

    {
        id: 3,
        category: "Research Tools",
        readTime: "10 min read",
        title: "PAIR Recommends: Research Rabbit",
        datePublished: "2025-12-22",
        dateModified: "2025-12-22",
        shortDescription:
            "Research Rabbit is a tool that helps researchers discover, connect, and track academic papers through dynamic citation networks, making the research process faster, more visual, and easier to manage.",
        texts: [
            {
                id: 1,
                text: "Research Rabbit is a discovery tool designed to help students and researchers explore past studies more effectively. Instead of relying only on traditional search engines or journal browsing, it offers a more connected and visual way to find relevant literature."
            },
            {
                id: 2,
                text: "Its main strength lies in building networks of related papers, citations, and topics through nodes. This allows users to see how studies connect to one another, follow new publications in their area of interest, and even track specific authors over time."
            },
            {
                id: 3,
                text: "Research Rabbit also includes practical features such as note-taking, exporting references in formats like BibTeX or RIS, and sharing collections for collaboration. Overall, it is a useful tool for speeding up literature review, identifying knowledge gaps, and generating new research ideas."
            }
        ],
        date: "12-22-2025",
        image: suggestionImg1,
        pdf: suggestion1,
        isFeatured: false,
        authors: [
            { name: "PAIR Research Team", title: "" },
        ]
    },

    {
        id: 4,
        category: "Research Tools",
        readTime: "10 min read",
        title: "PAIR Recommends: NotebookLM",
        datePublished: "2025-12-22",
        dateModified: "2025-12-22",
        shortDescription:
            "NotebookLM is a research and note-taking tool that helps users organize sources, interact with material through AI, and turn research into practical outputs such as summaries, audio overviews, and study aids.",
        texts: [
            {
                id: 1,
                text: "NotebookLM is presented as a natural follow-up to tools like Research Rabbit: once you have gathered articles, insights, and sources, you still need a way to organize and work with them in a clear and useful format."
            },
            {
                id: 2,
                text: "Developed within Google’s broader AI ecosystem, NotebookLM allows users to collect different kinds of materials, including PDFs, websites, and other sources, and keep them in one place for structured research work."
            },
            {
                id: 3,
                text: "Its interface is built around three main functions: managing sources, chatting with an AI assistant about the collected material, and using the Studio tools to generate outputs such as audio overviews, mind maps, flashcards, and reports."
            },
            {
                id: 4,
                text: "Overall, NotebookLM is a practical and user-friendly tool for researchers and students who want more control over their notes and sources. While privacy and accuracy still require attention, it offers a strong first step toward more personalized and productive AI-supported research workflows."
            }
        ],
        date: "12-22-2025",
        image: suggestionImg2,
        pdf: suggestion2,
        isFeatured: false,
        authors: [
            { name: "PAIR Research Team", title: "" },
        ]
    },

    {
        id: 5,
        category: "AI in Psychotherapy",
        readTime: "6 min read",
        title: "PAIR Research #3: AI Integration in Psychotherapy - Benefits and Risks",
        datePublished: "2026-12-13",
        dateModified: "2026-12-13",
        shortDescription:
            "This third PAIR literature review looks at how generative AI is entering psychotherapy: continuous care between sessions and support for clinicians on one side, and risks to client agency, mentalization and the therapeutic relationship on the other.",
        texts: [
            {
                id: 1,
                text: "Generative AI and large language models are quickly finding their way into mental health services, changing the traditional two-person structure of psychotherapy. Rather than asking whether AI can replace therapists, recent research asks how it can complement the clinical process."
            },
            {
                id: 2,
                text: "This third PAIR literature review brings together recent studies on both sides of the question: AI-enabled continuous care between sessions, support for clinicians in asynchronous therapy and the \"augmented clinician\" model, alongside the paradox of agency, AI sycophancy and the limits of mentalizing without a mind."
            },
            {
                id: 3,
                text: "Taken together, the evidence points to a clear conclusion: generative AI can strengthen psychotherapy as a hybrid tool under human oversight, but it cannot stand in for the human therapist."
            }
        ],
        date: "12-13-2026",
        image: articleImg3,
        pdf: article3,
        isFeatured: false,
        authors: [
            { name: "PAIR Research Team", title: "" },
        ]
    },

    {
        id: 6,
        category: "Research Tools",
        readTime: "8 min read",
        title: "PAIR Recommends: Consensus",
        datePublished: "2026-12-13",
        dateModified: "2026-12-13",
        shortDescription:
            "Consensus is an AI-powered academic search engine. This step-by-step guide shows how to use it as a research assistant rather than a paper finder: develop questions, evaluate evidence, compare methods, find gaps and build literature reviews.",
        texts: [
            {
                id: 1,
                text: "Consensus searches a large academic database and uses AI to synthesise findings from the papers it retrieves. Used well, it can do much more than find papers: it can help you develop questions, weigh evidence and build a literature review."
            },
            {
                id: 2,
                text: "This guide takes you through five levels and 18 steps, from your first search to evidence matrices and challenging your own hypothesis. Every step uses the same example question from psychology and AI research: do people trust AI-generated advice differently when they believe it comes from a human?"
            },
            {
                id: 3,
                text: "It closes with the most common mistakes, a small research toolkit and a seven-day training plan. The rule throughout: read the original and verify everything."
            }
        ],
        date: "12-13-2026",
        image: consensusCover,
        video: consensusCoverVideo,
        pdf: suggestion3,
        isFeatured: false,
        authors: [
            { name: "PAIR Research Team", title: "" },
        ]
    }


];