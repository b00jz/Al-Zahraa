export class HadithManager {
    constructor() {
        // Using fawazahmed0/hadith-api (CDN)
        this.baseUrl = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1';
    }

    /**
     * Get Info (Books list)
     */
    async getBooks() {
        return [
            { id: 'bukhari', name: 'Sahih Al-Bukhari', author: 'Imam Bukhari' },
            { id: 'muslim', name: 'Sahih Muslim', author: 'Imam Muslim' }
        ];
    }

    /**
     * Get Sections (Chapters) for a specific book
     * @param {string} bookId 'bukhari' or 'muslim'
     */
    async getSections(bookId) {
        try {
            // Fetch the main info file which contains metadata for all books
            const endpoint = `${this.baseUrl}/info.min.json`;
            const response = await fetch(endpoint);
            const data = await response.json();

            // Structure: data[bookId].metadata.sections
            const sections = data[bookId]?.metadata?.sections;

            if (!sections) {
                console.error(`No sections found for book: ${bookId}`);
                return [];
            }

            // The API returns an object where keys are section IDs and values are section names
            return Object.entries(sections).map(([id, name]) => ({
                id: id,
                title: name
            })).sort((a, b) => parseFloat(a.id) - parseFloat(b.id)); // Ensure numeric sort

        } catch (error) {
            console.error(`Failed to fetch sections for ${bookId}:`, error);
            // Fallback or empty
            return [];
        }
    }

    /**
     * Get Hadiths for a specific section
     * @param {string} bookId 
     * @param {string} sectionId 
     */
    async getHadiths(bookId, sectionId) {
        try {
            // 1. Fetch English Data
            const enUrl = `${this.baseUrl}/editions/eng-${bookId}/sections/${sectionId}.json`;
            const enRes = await fetch(enUrl);
            const enData = await enRes.json();

            // 2. Fetch Arabic Data
            const arUrl = `${this.baseUrl}/editions/ara-${bookId}/sections/${sectionId}.json`;
            const arRes = await fetch(arUrl);
            const arData = await arRes.json();

            // 3. Merge based on hadithnumber
            // We use a map for faster lookup of Arabic text
            const arMap = new Map();
            if (arData && arData.hadiths) {
                arData.hadiths.forEach(h => arMap.set(h.hadithnumber, h.text));
            }

            const hadiths = enData.hadiths.map(h => {
                const arText = arMap.get(h.hadithnumber);
                return {
                    id: h.hadithnumber,
                    text_en: h.text,
                    text_ar: arText !== undefined ? arText : 'Arabic text unavailable',
                    grades: h.grades || []
                };
            });

            return hadiths;

        } catch (error) {
            console.error(`Failed to fetch hadiths for ${bookId}/${sectionId}:`, error);
            return [];
        }
    }
}
