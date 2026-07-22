import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { menuService } from '../../services/menuService';
import { useCart } from '../../context/CartContext';
import { FiSearch, FiShoppingCart, FiStar, FiClock, FiMoon, FiSun, FiX } from 'react-icons/fi';
import { GiChefToque } from 'react-icons/gi';
import toast from 'react-hot-toast';
import './MenuPage.css';

const SkeletonCard = () => (
  <div className="food-card skeleton-card">
    <div className="skeleton" style={{ height: 200 }} />
    <div style={{ padding: '16px' }}>
      <div className="skeleton" style={{ height: 20, marginBottom: 8, width: '70%' }} />
      <div className="skeleton" style={{ height: 14, marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 14, width: '50%', marginBottom: 16 }} />
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div className="skeleton" style={{ height: 22, width: '30%' }} />
        <div className="skeleton" style={{ height: 36, width: '35%', borderRadius: 20 }} />
      </div>
    </div>
  </div>
);

export default function MenuPage() {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const { addItem, totalItems, totalAmount } = useCart();

  const [categories, setCategories] = useState([]);
  const [foods, setFoods] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedFood, setSelectedFood] = useState(null);
  const [instructions, setInstructions] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (darkMode) document.body.classList.add('dark-mode');
    else document.body.classList.remove('dark-mode');
  }, [darkMode]);

  useEffect(() => {
    menuService.getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const loadFoods = useCallback(() => {
    setLoading(true);
    menuService.getFoods(selectedCategory, search)
      .then(r => setFoods(r.data))
      .catch(() => toast.error('Failed to load menu'))
      .finally(() => setLoading(false));
  }, [selectedCategory, search]);

  useEffect(() => {
    const timer = setTimeout(loadFoods, 300);
    return () => clearTimeout(timer);
  }, [loadFoods]);

  const openModal = (food) => {
    setSelectedFood(food);
    setInstructions('');
    setQuantity(1);
  };

  const handleAddToCart = () => {
    addItem(selectedFood, quantity, instructions);
    setSelectedFood(null);
  };

  const quickInstructions = ['Extra spicy', 'Less spicy', 'No onion', 'No garlic', 'Extra cheese', 'Less oil'];

  return (
    <div className={`menu-page ${darkMode ? 'dark' : ''}`}>
      {/* Header */}
      <header className="menu-header">
        <div className="menu-header-inner">
          <div className="logo-section">
            <div className="logo-icon">🍽️</div>
            <div>
              <h1 className="logo-title">SmartDine</h1>
              <p className="table-label">Table {tableId}</p>
            </div>
          </div>
          <div className="header-actions">
            <button className="btn-icon" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>
            <button className="cart-btn" onClick={() => navigate(`/table/${tableId}/cart`)}>
              <FiShoppingCart size={20} />
              {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
              {totalItems > 0 && (
                <span className="cart-amount">₹{totalAmount.toFixed(0)}</span>
              )}
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="search-container">
          <FiSearch className="search-icon" size={18} />
          <input
            className="search-input"
            type="text"
            placeholder="Search your favourite food..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')}>
              <FiX size={16} />
            </button>
          )}
        </div>
      </header>

      {/* Category Filter */}
      <div className="category-bar">
        <div className="category-scroll">
          <button
            className={`category-chip ${selectedCategory === null ? 'active' : ''}`}
            onClick={() => setSelectedCategory(null)}
          >
            <span>🍽️</span> All
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`category-chip ${selectedCategory === cat.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat.id)}
            >
              <span>{cat.icon}</span> {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Food Grid */}
      <main className="menu-content">
        {!search && !selectedCategory && (
          <div className="section-header">
            <h2>Our Menu</h2>
            <p>{foods.length} delicious items</p>
          </div>
        )}

        <div className="food-grid">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : foods.length === 0
              ? (
                <div className="empty-state">
                  <div className="empty-icon">🍽️</div>
                  <h3>No items found</h3>
                  <p>Try a different search or category</p>
                </div>
              )
              : foods.map((food, i) => (
                <div
                  key={food.id}
                  className="food-card animate-fade-in"
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className="food-img-wrapper">
                    <img
                      src={food.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'}
                      alt={food.name}
                      className="food-img"
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'; }}
                    />
                    <div className="food-badges">
                      <span className={`badge ${food.veg ? 'badge-veg' : 'badge-nonveg'}`}>
                        {food.veg ? '🟢 Veg' : '🔴 Non-Veg'}
                      </span>
                      {food.bestseller && <span className="badge badge-bestseller">⭐ Bestseller</span>}
                      {food.chefSpecial && <span className="badge badge-chef">👨‍🍳 Chef's Special</span>}
                    </div>
                    {!food.available && (
                      <div className="unavailable-overlay">Not Available</div>
                    )}
                  </div>
                  <div className="food-body">
                    <h3 className="food-name">{food.name}</h3>
                    <p className="food-desc">{food.description}</p>
                    <div className="food-meta">
                      <span className="food-rating">
                        <FiStar size={12} /> {food.rating}
                      </span>
                      <span className="food-time">
                        <FiClock size={12} /> {food.prepTime} min
                      </span>
                    </div>
                    <div className="food-footer">
                      <span className="food-price">₹{food.price}</span>
                      <button
                        className="add-btn"
                        disabled={!food.available}
                        onClick={() => openModal(food)}
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                </div>
              ))
          }
        </div>
      </main>

      {/* Floating Cart Button */}
      {totalItems > 0 && (
        <div className="floating-cart animate-bounce-in">
          <button className="floating-cart-btn" onClick={() => navigate(`/table/${tableId}/cart`)}>
            <span className="floating-cart-items">{totalItems} items</span>
            <span>View Cart →</span>
            <span className="floating-cart-price">₹{totalAmount.toFixed(0)}</span>
          </button>
        </div>
      )}

      {/* Add to Cart Modal */}
      {selectedFood && (
        <div className="modal-overlay" onClick={() => setSelectedFood(null)}>
          <div className="modal animate-bounce-in" onClick={e => e.stopPropagation()}>
            <img
              src={selectedFood.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'}
              alt={selectedFood.name}
              className="modal-img"
              onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'; }}
            />
            <button className="modal-close" onClick={() => setSelectedFood(null)}>
              <FiX size={20} />
            </button>
            <div className="modal-body">
              <div className="modal-header-row">
                <h3>{selectedFood.name}</h3>
                <span className="modal-price">₹{selectedFood.price}</span>
              </div>
              <p className="modal-desc">{selectedFood.description}</p>

              {/* Quick Instructions */}
              <div className="modal-section">
                <label className="form-label">Quick Add Instructions</label>
                <div className="instruction-chips">
                  {quickInstructions.map(qi => (
                    <button
                      key={qi}
                      className={`instruction-chip ${instructions.includes(qi) ? 'active' : ''}`}
                      onClick={() => setInstructions(prev =>
                        prev.includes(qi)
                          ? prev.replace(qi, '').replace(', ,', ',').trim().replace(/^,|,$/g, '')
                          : prev ? `${prev}, ${qi}` : qi
                      )}
                    >
                      {qi}
                    </button>
                  ))}
                </div>
              </div>

              <div className="modal-section">
                <label className="form-label">Special Instructions</label>
                <textarea
                  className="form-control"
                  rows={2}
                  placeholder="Any custom requests?"
                  value={instructions}
                  onChange={e => setInstructions(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <div className="qty-control">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity(q => q + 1)}>+</button>
                </div>
                <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={handleAddToCart}>
                  Add to Cart • ₹{(selectedFood.price * quantity).toFixed(0)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
