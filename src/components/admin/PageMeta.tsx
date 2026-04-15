import { useEffect } from "react";

interface PageMetaProps {
    title: string;
    description: string;
}

export const PageMeta = ({ title, description }: PageMetaProps) => {
    useEffect(() => {
        document.title = `${title} | CommunEdge Admin Hub`;

        // Update or create meta description
        let metaDescription = document.querySelector('meta[name="description"]');
        if (!metaDescription) {
            metaDescription = document.createElement('meta');
            metaDescription.setAttribute('name', 'description');
            document.head.appendChild(metaDescription);
        }
        metaDescription.setAttribute('content', description);

        // Update or create og:title
        let ogTitle = document.querySelector('meta[property="og:title"]');
        if (!ogTitle) {
            ogTitle = document.createElement('meta');
            ogTitle.setAttribute('property', 'og:title');
            document.head.appendChild(ogTitle);
        }
        ogTitle.setAttribute('content', title);
    }, [title, description]);

    return null;
};
