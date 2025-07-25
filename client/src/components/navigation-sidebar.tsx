import { ScrollArea } from "@/components/ui/scroll-area";
import { bookContent as paperContent } from "@shared/book-content";

// Create a table of contents based on The Art of War by Sun Tzu
const createTableOfContents = () => {
  const tableOfContents: Array<{ id: string; title: string; level: number }> = [
    // The Art of War chapters
    { id: "section-1", title: "I. Laying Plans", level: 0 },
    { id: "section-2", title: "II. Waging War", level: 0 },
    { id: "section-3", title: "III. Attack by Stratagem", level: 0 },
    { id: "section-4", title: "IV. Tactical Dispositions", level: 0 },
    { id: "section-5", title: "V. Energy", level: 0 },
    { id: "section-6", title: "VI. Weak Points and Strong", level: 0 },
    { id: "section-7", title: "VII. Maneuvering", level: 0 },
    { id: "section-8", title: "VIII. Variation in Tactics", level: 0 },
    { id: "section-9", title: "IX. The Army on the March", level: 0 },
    { id: "section-10", title: "X. Terrain", level: 0 },
    { id: "section-11", title: "XI. The Nine Situations", level: 0 },
    { id: "section-12", title: "XII. The Attack by Fire", level: 0 },
    { id: "section-13", title: "XIII. The Use of Spies", level: 0 }
  ];
  
  return tableOfContents;
};

const tableOfContents = createTableOfContents();



export default function NavigationSidebar() {
  const handleNavClick = (id: string) => {
    console.log(`Clicking navigation item: ${id}`);
    
    // First try to find exact ID match
    let element = document.getElementById(id);
    console.log(`Found element by ID: ${!!element}`);
    
    // If not found, try to find the content by searching text
    if (!element) {
      const titleMap: { [key: string]: string } = {
        "section-1": "I. LAYING PLANS",
        "section-2": "II. WAGING WAR", 
        "section-3": "III. ATTACK BY STRATAGEM",
        "section-4": "IV. TACTICAL DISPOSITIONS",
        "section-5": "V. ENERGY",
        "section-6": "VI. WEAK POINTS AND STRONG",
        "section-7": "VII. MANEUVERING",
        "section-8": "VIII. VARIATION IN TACTICS",
        "section-9": "IX. THE ARMY ON THE MARCH",
        "section-10": "X. TERRAIN",
        "section-11": "XI. THE NINE SITUATIONS",
        "section-12": "XII. THE ATTACK BY FIRE",
        "section-13": "XIII. THE USE OF SPIES"
      };
      
      const searchText = titleMap[id];
      console.log(`Searching for text: ${searchText}`);
      
      if (searchText) {
        // Find all elements containing this text in the document content area
        const contentArea = document.querySelector('[data-document-content]');
        if (contentArea) {
          const allElements = contentArea.querySelectorAll('h1, h2, h3, h4, h5, h6, p');
          for (let i = 0; i < allElements.length; i++) {
            const el = allElements[i];
            const textContent = el.textContent || '';
            
            // Skip table of contents sections - look for actual lecture content
            // We want to skip the TOC entries and find the actual lecture headings/content
            if (textContent.includes(searchText) && 
                !textContent.includes('Table of Contents') && 
                !el.closest('.table-of-contents') &&
                // Skip short entries that are likely table of contents
                textContent.length > 100) {
              element = el as HTMLElement;
              console.log(`Found element by text search: ${el.tagName} - ${textContent.substring(0, 50)}...`);
              break;
            }
          }
        }
      }
    }
    
    if (element) {
      console.log(`Scrolling to element: ${element.tagName}#${element.id || 'no-id'}`);
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      
      // Add a temporary highlight to show the user where they landed
      element.style.backgroundColor = '#fef3c7';
      setTimeout(() => {
        element.style.backgroundColor = '';
      }, 2000);
    } else {
      console.log(`No element found for navigation ID: ${id}`);
    }
  };

  return (
    <aside className="w-48 bg-card shadow-sm border-r border-border sticky top-16 h-[calc(100vh-160px)]">
      <div className="p-3 h-full flex flex-col">
        <h3 className="font-inter font-semibold text-sm text-foreground mb-3 flex-shrink-0">
          Table of Contents
        </h3>
        <ScrollArea className="flex-1 h-full">
          <div className="pr-2">
            <nav className="space-y-1">
              {tableOfContents.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => handleNavClick(entry.id)}
                  className={`block w-full text-left px-2 py-1.5 text-xs hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-300 rounded transition-colors font-normal ${
                    entry.level === 0 ? 'text-slate-800 dark:text-slate-200' : 
                    entry.level === 1 ? 'pl-4 text-slate-700 dark:text-slate-300' : 
                    'pl-6 text-slate-700 dark:text-slate-300'
                  }`}
                  title={entry.title}
                >
                  <span className="block text-xs leading-tight whitespace-normal">
                    {entry.title}
                  </span>
                </button>
              ))}
            </nav>
          </div>
        </ScrollArea>
      </div>
    </aside>
  );
}
