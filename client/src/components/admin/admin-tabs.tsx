interface AdminTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function AdminTabs({ activeTab, setActiveTab }: AdminTabsProps) {
  const tabs = [
    { id: "reservations", label: "Reservations" },
    { id: "table-editor", label: "Table Editor" },
    { id: "blocked-dates", label: "Blocked Dates" },
    { id: "instagram-feed", label: "Instagram Feed" },
    { id: "settings", label: "Settings" }
  ];
  
  return (
    <div className="border-b border-gray-300 mb-6">
      <ul className="flex flex-wrap -mb-px">
        {tabs.map((tab) => (
          <li key={tab.id} className="mr-2">
            <button
              className={`inline-block py-2 px-4 font-medium border-b-2 ${
                activeTab === tab.id
                  ? "text-primary border-primary"
                  : "text-neutral-dark border-transparent hover:text-primary"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
