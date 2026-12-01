import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight, CalendarDays, Check, ChevronDown, Compass, Heart,
  LayoutDashboard, MapPin, Plus, Search, Sparkles, Wallet, X, Trash2,
  Plane, Menu
} from "lucide-react";
import { destinations, starterTrips } from "./data.js";
import { formatCurrency, getBudgetPercent, getSpent } from "./utils.js";

const STORAGE_KEY = "tripmate-trips-v1";
const FAV_KEY = "tripmate-favourites-v1";

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const testError = 10;
  const [trips, setTrips] = useState(() => readStorage(STORAGE_KEY, starterTrips));
  const [favourites, setFavourites] = useState(() => readStorage(FAV_KEY, []));
  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [showTripForm, setShowTripForm] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(trips)), [trips]);
  useEffect(() => localStorage.setItem(FAV_KEY, JSON.stringify(favourites)), [favourites]);

  const selectedTrip = trips.find((trip) => trip.id === selectedTripId) || null;
  const totalBudget = trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0);
  const totalSpent = trips.reduce((sum, trip) => sum + getSpent(trip), 0);

  const filteredDestinations = useMemo(() => destinations.filter((destination) => {
    const term = search.toLowerCase();
    return `${destination.name} ${destination.country} ${destination.type}`.toLowerCase().includes(term);
  }), [search]);

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  function addTrip(form) {
    const trip = {
      ...form,
      id: crypto.randomUUID(),
      travellers: Number(form.travellers),
      budget: Number(form.budget),
      expenses: [],
      activities: [],
      checklist: []
    };

    setTrips((current) => [trip, ...current]);
    setShowTripForm(false);
    setSelectedTripId(trip.id);
    setActiveTab("My Trips");
    notify("Your trip has been created!");
  }

  function updateTrip(updatedTrip) {
    setTrips((current) =>
      current.map((trip) => trip.id === updatedTrip.id ? updatedTrip : trip)
    );
  }

  function deleteTrip(id) {
    setTrips((current) => current.filter((trip) => trip.id !== id));
    setSelectedTripId(null);
    notify("Trip deleted.");
  }

  function toggleFavourite(id) {
    setFavourites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function openDestination(destination) {
    setShowTripForm(true);
    setSelectedTripId(null);
    setPrefillDestination(destination.name);
  }

  const [prefillDestination, setPrefillDestination] = useState("");

  const navItems = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "Explore", icon: Compass },
    { label: "My Trips", icon: Plane },
    { label: "Favourites", icon: Heart }
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${showMobileNav ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-icon"><Compass size={21} /></span>
          <span>tripmate<span className="brand-dot">.</span></span>
        </div>

        <div className="side-label">MENU</div>

        <nav>
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-link ${activeTab === label ? "active" : ""}`}
              onClick={() => {
                setActiveTab(label);
                setSelectedTripId(null);
                setShowMobileNav(false);
              }}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {label === "My Trips" &&
                <span className="nav-count">{trips.length}</span>
              }
            </button>
          ))}
        </nav>

        <div className="sidebar-card">
          <div className="sidebar-card-icon"><Sparkles size={17} /></div>
          <p className="sidebar-card-title">Your next story starts here.</p>
          <p className="sidebar-card-copy">A little planning goes a long way.</p>
          <button
            className="sidebar-card-button"
            onClick={() => setShowTripForm(true)}
          >
            Plan a trip <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="sidebar-bottom">
          <span className="avatar">T</span>
          <div>
            <strong>Travel planner</strong>
            <small>Your personal space</small>
          </div>
          <ChevronDown size={16} />
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setShowMobileNav(!showMobileNav)}
            aria-label="Toggle menu"
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span>
            <strong>{selectedTrip ? selectedTrip.name : activeTab}</strong>
          </div>

          <div className="topbar-right">
            <span className="today-label">
              <span className="status-dot" /> Your travel space
            </span>
            <button
              className="primary-button top-create"
              onClick={() => setShowTripForm(true)}
            >
              <Plus size={17} /> Create trip
            </button>
          </div>
        </header>

        <div className="page-content">
          {selectedTrip ? (
            <TripDetail
              trip={selectedTrip}
              onBack={() => setSelectedTripId(null)}
              onUpdate={updateTrip}
              onDelete={deleteTrip}
              onAddActivity={() => setShowActivityForm(true)}
              onAddExpense={() => setShowExpenseForm(true)}
              notify={notify}
            />
          ) : activeTab === "Overview" ? (
            <Overview
              trips={trips}
              totalBudget={totalBudget}
              totalSpent={totalSpent}
              onCreate={() => setShowTripForm(true)}
              onExplore={() => setActiveTab("Explore")}
              onOpenTrip={setSelectedTripId}
              onToggleFavourite={toggleFavourite}
              favourites={favourites}
            />
          ) : activeTab === "Explore" ? (
            <Explore
              search={search}
              setSearch={setSearch}
              destinations={filteredDestinations}
              favourites={favourites}
              onToggleFavourite={toggleFavourite}
              onPlan={openDestination}
            />
          ) : activeTab === "Favourites" ? (
            <Explore
              search={search}
              setSearch={setSearch}
              destinations={filteredDestinations.filter(
                (item) => favourites.includes(item.id)
              )}
              favourites={favourites}
              onToggleFavourite={toggleFavourite}
              onPlan={openDestination}
              isFavouritePage
            />
          ) : (
            <MyTrips
              trips={trips}
              onOpenTrip={setSelectedTripId}
              onCreate={() => setShowTripForm(true)}
              onDelete={deleteTrip}
            />
          )}
        </div>
      </main>

      {showTripForm && (
        <TripForm
          initialDestination={prefillDestination}
          onClose={() => {
            setShowTripForm(false);
            setPrefillDestination("");
          }}
          onSave={addTrip}
        />
      )}

      {showActivityForm && selectedTrip && (
        <ActivityForm
          onClose={() => setShowActivityForm(false)}
          onSave={(activity) => {
            updateTrip({
              ...selectedTrip,
              activities: [
                ...selectedTrip.activities,
                { ...activity, id: crypto.randomUUID() }
              ]
            });
            setShowActivityForm(false);
            notify("Activity added.");
          }}
        />
      )}

      {showExpenseForm && selectedTrip && (
        <ExpenseForm
          onClose={() => setShowExpenseForm(false)}
          onSave={(expense) => {
            updateTrip({
              ...selectedTrip,
              expenses: [
                ...selectedTrip.expenses,
                {
                  ...expense,
                  id: crypto.randomUUID(),
                  amount: Number(expense.amount)
                }
              ]
            });
            setShowExpenseForm(false);
            notify("Expense added.");
          }}
        />
      )}

      {toast && (
        <div className="toast">
          <Check size={17} />{toast}
        </div>
      )}
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function Overview({
  trips, totalBudget, totalSpent, onCreate,
  onExplore, onOpenTrip, onToggleFavourite, favourites
}) {
  return (
    <>
      <section className="welcome-banner">
        <div className="welcome-copy">
          <div className="welcome-kicker">
            <Sparkles size={14} /> YOUR NEXT ADVENTURE AWAITS
          </div>
          <h1>Make room for<br /><em>new memories.</em></h1>
          <p>
            Dream it, plan it, go live it. Keep all your travel plans
            in one happy place.
          </p>
          <div className="welcome-actions">
            <button className="light-button" onClick={onCreate}>
              Plan a new trip <ArrowUpRight size={16} />
            </button>
            <button className="text-button-light" onClick={onExplore}>
              Explore destinations
            </button>
          </div>
        </div>

        <div className="welcome-art">
          <div className="sun-circle" />
          <div className="art-label">
            <MapPin size={14} /> somewhere beautiful
          </div>
          <div className="art-stamp">GO<br />EXPLORE</div>
        </div>
      </section>

      <div className="section-title-row">
        <div>
          <div className="eyebrow">AT A GLANCE</div>
          <h2>Your travel overview</h2>
        </div>
        <span className="muted-small">
          A little progress, a lot of possibilities
        </span>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={<Plane />}
          label="Total trips"
          value={trips.length}
          note="Your planned adventures"
        />
        <StatCard
          icon={<Wallet />}
          label="Planned budget"
          value={formatCurrency(totalBudget)}
          note="Across all your trips"
        />
        <StatCard
          icon={<Wallet />}
          label="Total expenses"
          value={formatCurrency(totalSpent)}
          note="What you've added so far"
        />
      </div>

      <div className="content-grid">
        <section className="panel upcoming-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">YOUR PLANS</div>
              <h2>Recent trips</h2>
            </div>
            <button className="subtle-link" onClick={onExplore}>
              Explore more <ArrowUpRight size={15} />
            </button>
          </div>

          {trips.length ? (
            trips.slice(0, 2).map((trip) => (
              <TripMini
                key={trip.id}
                trip={trip}
                onClick={() => onOpenTrip(trip.id)}
              />
            ))
          ) : (
            <EmptyState
              title="Your travel story starts here"
              text="Create your first trip and start planning."
            />
          )}
        </section>

        <section className="panel inspiration-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">A LITTLE INSPIRATION</div>
              <h2>Places to dream about</h2>
            </div>
          </div>

          {destinations.slice(0, 3).map((destination) => (
            <div className="inspiration-item" key={destination.id}>
              <img src={destination.image} alt={destination.name} />
              <div>
                <strong>{destination.name}</strong>
                <small>{destination.type}</small>
              </div>
              <button
                className={`icon-button ${favourites.includes(destination.id) ? "liked" : ""}`}
                onClick={() => onToggleFavourite(destination.id)}
                aria-label="Toggle favourite"
              >
                <Heart
                  size={17}
                  fill={favourites.includes(destination.id) ? "currentColor" : "none"}
                />
              </button>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}

function StatCard({ icon, label, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-icon">{icon}</span>
        <span className="stat-label">{label}</span>
      </div>
      <strong className="stat-value">{value}</strong>
      <small>{note}</small>
    </div>
  );
}

function TripMini({ trip, onClick }) {
  const spent = getSpent(trip);

  return (
    <button className="trip-mini" onClick={onClick}>
      <div className="trip-mini-icon"><MapPin size={19} /></div>
      <div className="trip-mini-info">
        <strong>{trip.name}</strong>
        <span>{trip.destination} · {trip.startDate || "Date not set"}</span>
      </div>
      <div className="trip-mini-budget">
        <strong>{formatCurrency(spent)}</strong>
        <span>spent</span>
      </div>
      <ArrowUpRight size={17} />
    </button>
  );
}

function Explore({
  search, setSearch, destinations: items, favourites,
  onToggleFavourite, onPlan, isFavouritePage = false
}) {
  return (
    <>
      <PageHeading
        eyebrow={isFavouritePage ? "SAVED FOR LATER" : "FIND YOUR NEXT ESCAPE"}
        title={isFavouritePage ? "Your favourite places" : "Explore destinations"}
        description={
          isFavouritePage
            ? "All the places you've saved for a future adventure."
            : "A little inspiration for wherever you want to go next."
        }
      />

      <div className="search-wrap">
        <Search size={19} />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search destinations, countries or travel styles..."
        />
        <span>⌘ K</span>
      </div>

      {items.length ? (
        <div className="destination-grid">
          {items.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              favourite={favourites.includes(destination.id)}
              onToggle={() => onToggleFavourite(destination.id)}
              onPlan={() => onPlan(destination)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No destinations found"
          text="Try another search or save a destination from Explore."
        />
      )}
    </>
  );
}

function DestinationCard({ destination, favourite, onToggle, onPlan }) {
  return (
    <article className="destination-card">
      <div className="destination-image">
        <img src={destination.image} alt={destination.name} />
        <span className="destination-type">{destination.type}</span>
        <button
          className={`favourite-button ${favourite ? "liked" : ""}`}
          onClick={onToggle}
          aria-label="Save destination"
        >
          <Heart size={18} fill={favourite ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="destination-info">
        <div className="destination-location">
          <MapPin size={13} />{destination.country}
        </div>
        <h3>{destination.name}</h3>
        <p>{destination.description}</p>

        <div className="destination-bottom">
          <div>
            <small>ESTIMATED FROM</small>
            <strong>
              {formatCurrency(destination.cost)} <span>/ person</span>
            </strong>
          </div>
          <button
            className="round-arrow"
            onClick={onPlan}
            aria-label={`Plan a trip to ${destination.name}`}
          >
            <ArrowUpRight size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}

function MyTrips({ trips, onOpenTrip, onCreate, onDelete }) {
  return (
    <>
      <PageHeading
        eyebrow="ALL YOUR ADVENTURES"
        title="My trips"
        description="Every plan, detail and little adventure — all together."
        action={
          <button className="primary-button" onClick={onCreate}>
            <Plus size={17} /> New trip
          </button>
        }
      />

      {trips.length ? (
        <div className="my-trips-grid">
          {trips.map((trip) => (
            <article className="my-trip-card" key={trip.id}>
              <div className="my-trip-top">
                <span className="trip-tag">
                  <MapPin size={13} /> {trip.destination}
                </span>
                <button
                  className="icon-button delete-button"
                  onClick={() => onDelete(trip.id)}
                  aria-label="Delete trip"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <h3>{trip.name}</h3>

              <div className="trip-meta">
                <span><CalendarDays size={14} />{trip.startDate || "Date not set"}</span>
                <span><Plane size={14} />{trip.travellers} travellers</span>
              </div>

              <div className="trip-card-progress">
                <div>
                  <span>Budget used</span>
                  <strong>{getBudgetPercent(trip)}%</strong>
                </div>
                <div className="progress-track">
                  <span style={{ width: `${getBudgetPercent(trip)}%` }} />
                </div>
              </div>

              <button
                className="view-trip-button"
                onClick={() => onOpenTrip(trip.id)}
              >
                View trip details <ArrowUpRight size={16} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No trips planned yet"
          text="Create your first trip and it will appear here."
          action={
            <button className="primary-button" onClick={onCreate}>
              <Plus size={16} /> Create your first trip
            </button>
          }
        />
      )}
    </>
  );
}

function TripDetail({
  trip, onBack, onUpdate, onDelete,
  onAddActivity, onAddExpense, notify
}) {
  const spent = getSpent(trip);
  const [newCheck, setNewCheck] = useState("");

  function removeActivity(id) {
    onUpdate({
      ...trip,
      activities: trip.activities.filter((item) => item.id !== id)
    });
    notify("Activity removed.");
  }

  function removeExpense(id) {
    onUpdate({
      ...trip,
      expenses: trip.expenses.filter((item) => item.id !== id)
    });
    notify("Expense removed.");
  }

  function addChecklist(event) {
    event.preventDefault();
    if (!newCheck.trim()) return;

    onUpdate({
      ...trip,
      checklist: [...trip.checklist, newCheck.trim()]
    });

    setNewCheck("");
  }

  function toggleCheck(item) {
    const done = trip.checklistDone || [];

    onUpdate({
      ...trip,
      checklistDone: done.includes(item)
        ? done.filter((x) => x !== item)
        : [...done, item]
    });
  }

  return (
    <>
      <button className="back-link" onClick={onBack}>
        ← Back to trips
      </button>

      <div className="detail-hero">
        <div>
          <div className="eyebrow">YOUR TRIP DETAILS</div>
          <h1>{trip.name}</h1>
          <p>
            <MapPin size={15} /> {trip.destination}
            <span>·</span>
            <CalendarDays size={15} />
            {trip.startDate || "Date not set"} — {trip.endDate || "Date not set"}
          </p>
        </div>
        <button className="danger-outline" onClick={() => onDelete(trip.id)}>
          <Trash2 size={15} /> Delete trip
        </button>
      </div>

      <div className="detail-stats">
        <StatCard
          icon={<Wallet />}
          label="Your budget"
          value={formatCurrency(trip.budget)}
          note="Total planned budget"
        />
        <StatCard
          icon={<Wallet />}
          label="You've spent"
          value={formatCurrency(spent)}
          note={`${getBudgetPercent(trip)}% of your budget`}
        />
        <StatCard
          icon={<Plane />}
          label="Travellers"
          value={trip.travellers}
          note="People on this trip"
        />
      </div>

      <div className="detail-columns">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">THE PLAN</div>
              <h2>Day-wise itinerary</h2>
            </div>
            <button className="small-primary" onClick={onAddActivity}>
              <Plus size={15} /> Add activity
            </button>
          </div>

          {trip.activities.length ? (
            <div className="activity-list">
              {trip.activities.map((activity) => (
                <div className="activity-row" key={activity.id}>
                  <div className="activity-dot" />
                  <div className="activity-content">
                    <span>{activity.day} · {activity.time}</span>
                    <strong>{activity.title}</strong>
                  </div>
                  <button
                    className="icon-button"
                    onClick={() => removeActivity(activity.id)}
                    aria-label="Remove activity"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No activities added"
              text="Add places to visit and things to do each day."
            />
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">KEEP TRACK</div>
              <h2>Budget tracker</h2>
            </div>
            <button className="small-primary" onClick={onAddExpense}>
              <Plus size={15} /> Add expense
            </button>
          </div>

          <div className="budget-summary">
            <div>
              <span>Spent so far</span>
              <strong>{formatCurrency(spent)}</strong>
            </div>
            <div className="budget-percent">{getBudgetPercent(trip)}%</div>
          </div>

          <div className="progress-track large">
            <span style={{ width: `${getBudgetPercent(trip)}%` }} />
          </div>

          <div className="budget-remaining">
            <span>Budget remaining</span>
            <strong>
              {formatCurrency(Math.max(0, Number(trip.budget) - spent))}
            </strong>
          </div>

          {trip.expenses.length ? (
            <div className="expense-list">
              {trip.expenses.map((expense) => (
                <div className="expense-row" key={expense.id}>
                  <span className="expense-symbol"><Wallet size={16} /></span>
                  <div>
                    <strong>{expense.title}</strong>
                    <small>{expense.category}</small>
                  </div>
                  <b>{formatCurrency(expense.amount)}</b>
                  <button
                    className="icon-button"
                    onClick={() => removeExpense(expense.id)}
                    aria-label="Remove expense"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="empty-inline">Your expenses will appear here.</p>
          )}
        </section>
      </div>

      <section className="panel checklist-panel">
        <div className="panel-heading">
          <div>
            <div className="eyebrow">DON&apos;T FORGET</div>
            <h2>Packing checklist</h2>
          </div>
          <span className="check-count">
            {(trip.checklistDone || []).length}/{trip.checklist.length} done
          </span>
        </div>

        <form className="checklist-form" onSubmit={addChecklist}>
          <input
            value={newCheck}
            onChange={(event) => setNewCheck(event.target.value)}
            placeholder="Add something to pack..."
          />
          <button className="small-primary" type="submit">
            <Plus size={15} /> Add
          </button>
        </form>

        <div className="checklist-items">
          {trip.checklist.map((item) => (
            <label
              key={item}
              className={`check-item ${(trip.checklistDone || []).includes(item) ? "checked" : ""}`}
            >
              <input
                type="checkbox"
                checked={(trip.checklistDone || []).includes(item)}
                onChange={() => toggleCheck(item)}
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
      </section>
    </>
  );
}

function Modal({ title, subtitle, onClose, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>
          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function TripForm({ initialDestination, onClose, onSave }) {
  const [form, setForm] = useState({
    name: "",
    destination: initialDestination || "",
    startDate: "",
    endDate: "",
    travellers: 1,
    budget: ""
  });

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function submit(event) {
    event.preventDefault();
    onSave(form);
  }

  return (
    <Modal
      title="Plan a new trip"
      subtitle="Add the basics. You can fill in the details later."
      onClose={onClose}
    >
      <form className="form-grid" onSubmit={submit}>
        <label className="full-field">
          Trip name
          <input
            name="name"
            value={form.name}
            onChange={change}
            placeholder="e.g. Summer in the mountains"
            required
          />
        </label>

        <label>
          Destination
          <input
            name="destination"
            value={form.destination}
            onChange={change}
            placeholder="Where to?"
            required
          />
        </label>

        <label>
          Travellers
          <input
            name="travellers"
            type="number"
            min="1"
            max="30"
            value={form.travellers}
            onChange={change}
            required
          />
        </label>

        <label>
          Start date
          <input
            name="startDate"
            type="date"
            value={form.startDate}
            onChange={change}
          />
        </label>

        <label>
          End date
          <input
            name="endDate"
            type="date"
            min={form.startDate}
            value={form.endDate}
            onChange={change}
          />
        </label>

        <label className="full-field">
          Total budget (₹)
          <input
            name="budget"
            type="number"
            min="0"
            value={form.budget}
            onChange={change}
            placeholder="e.g. 25000"
            required
          />
        </label>

        <div className="form-actions full-field">
          <button type="button" className="cancel-button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button" type="submit">
            Create trip <ArrowUpRight size={16} />
          </button>
        </div>
      </form>
    </Modal>
  );
}

function ActivityForm({ onClose, onSave }) {
  const [form, setForm] = useState({
    day: "Day 1",
    title: "",
    time: "10:00"
  });

  function submit(event) {
    event.preventDefault();
    onSave(form);
  }

  return (
    <Modal
      title="Add an activity"
      subtitle="Give your day a little plan."
      onClose={onClose}
    >
      <form className="form-grid" onSubmit={submit}>
        <label>
          Day
          <select
            value={form.day}
            onChange={(e) => setForm({ ...form, day: e.target.value })}
          >
            {Array.from({ length: 14 }, (_, i) => (
              <option key={i}>Day {i + 1}</option>
            ))}
          </select>
        </label>

        <label>
          Time
          <input
            type="time"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            required
          />
        </label>

        <label className="full-field">
          Activity
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Visit the local market"
            required
          />
        </label>

        <div className="form-actions full-field">
          <button type="button" className="cancel-button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button">Add activity</button>
        </div>
      </form>
    </Modal>
  );
}

function ExpenseForm({ onClose, onSave }) {
  const [form, setForm] = useState({
    title: "",
    category: "Food",
    amount: ""
  });

  function submit(event) {
    event.preventDefault();
    onSave(form);
  }

  return (
    <Modal
      title="Add an expense"
      subtitle="Keep your trip budget up to date."
      onClose={onClose}
    >
      <form className="form-grid" onSubmit={submit}>
        <label className="full-field">
          Expense name
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Dinner"
            required
          />
        </label>

        <label>
          Category
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {["Food", "Stay", "Transport", "Activities", "Shopping", "Other"].map(
              (item) => <option key={item}>{item}</option>
            )}
          </select>
        </label>

        <label>
          Amount (₹)
          <input
            type="number"
            min="1"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            required
          />
        </label>

        <div className="form-actions full-field">
          <button type="button" className="cancel-button" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-button">Save expense</button>
        </div>
      </form>
    </Modal>
  );
}

function EmptyState({ title, text, action }) {
  return (
    <div className="empty-state">
      <span><Compass size={23} /></span>
      <strong>{title}</strong>
      <p>{text}</p>
      {action}
    </div>
  );
}

export default App;