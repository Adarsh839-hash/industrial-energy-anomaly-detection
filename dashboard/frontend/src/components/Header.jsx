
import { Bell, Search, UserCircle, Menu } from "lucide-react";

function Header({ activePage, onMenuClick }) {
    return (
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8">
            <button
                onClick={onMenuClick}
                className="md:hidden text-[#102A43] p-2 rounded-lg hover:bg-slate-100"
            >
                <Menu size={24} />
            </button>
            {/* Page title */}
            <div>
                <h2 className="text-base sm:text-lg md:text-xl font-bold text-[#102A43]">
                    {activePage}
                </h2>
                <p className="text-[10px] sm:text-xs md:text-sm text-slate-500">
                    Industrial Energy Monitoring Dashboard
                </p>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 bg-slate-100 px-3 py-2 rounded-lg">
                    <Search size={17} className="text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="bg-transparent outline-none text-sm w-32"
                    />
                </div>

                <button className="relative text-slate-600 hover:text-teal-600">
                    <Bell size={21} />
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                <div className="flex items-center gap-2">
                    <UserCircle size={30} className="text-[#102A43]" />
                    <div>
                        <p className="text-sm font-semibold text-[#102A43]">
                            Admin
                        </p>
                        <p className="text-xs text-slate-500">
                            Energy Manager
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;
