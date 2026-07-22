import { useState, useEffect } from 'react';
import AdminHeader from '../../components/AdminHeader';
import { adminService } from '../../services/orderService';
import { menuService } from '../../services/menuService';
import { FiPlus, FiSearch, FiEdit2, FiTrash2, FiCheck, FiX, FiImage, FiGrid, FiTag } from 'react-icons/fi';
import toast from 'react-hot-toast';
import './MenuManagement.css';

export default function MenuManagement() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Modal states
  const [showFoodModal, setShowFoodModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingFood, setEditingFood] = useState(null);

  // Form states
  const [foodForm, setFoodForm] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
    isVeg: true,
    isAvailable: true,
    isBestseller: false,
    isChefSpecial: false,
    prepTime: 15,
    imageUrl: ''
  });

  const [catForm, setCatForm] = useState({
    name: '',
    icon: '🍽️',
    displayOrder: 99
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [foodsRes, catRes] = await Promise.all([
        adminService.getFoods(),
        adminService.getCategories()
      ]);
      setFoods(foodsRes.data);
      setCategories(catRes.data);
    } catch {
      toast.error('Failed to load menu catalog');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddFood = () => {
    setEditingFood(null);
    setFoodForm({
      name: '',
      description: '',
      price: '',
      categoryId: categories.length > 0 ? categories[0].id : '',
      isVeg: true,
      isAvailable: true,
      isBestseller: false,
      isChefSpecial: false,
      prepTime: 15,
      imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'
    });
    setShowFoodModal(true);
  };

  const handleOpenEditFood = (food) => {
    setEditingFood(food);
    setFoodForm({
      name: food.name,
      description: food.description || '',
      price: food.price,
      categoryId: food.category ? food.category.id : '',
      isVeg: food.veg ?? food.isVeg ?? true,
      isAvailable: food.available ?? food.isAvailable ?? true,
      isBestseller: food.bestseller ?? food.isBestseller ?? false,
      isChefSpecial: food.chefSpecial ?? food.isChefSpecial ?? false,
      prepTime: food.prepTime || 15,
      imageUrl: food.imageUrl || ''
    });
    setShowFoodModal(true);
  };

  const handleSaveFood = async (e) => {
    e.preventDefault();
    try {
      if (editingFood) {
        await adminService.updateFood(editingFood.id, foodForm);
        toast.success('Food item updated successfully!');
      } else {
        await adminService.addFood(foodForm);
        toast.success('New food item added to menu!');
      }
      setShowFoodModal(false);
      loadData();
    } catch {
      toast.error('Failed to save food item');
    }
  };

  const handleDeleteFood = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await adminService.deleteFood(id);
      toast.success('Food item removed');
      setFoods(prev => prev.filter(f => f.id !== id));
    } catch {
      toast.error('Failed to delete food item');
    }
  };

  const handleToggleAvailability = async (food) => {
    const currentAvailable = food.available ?? food.isAvailable;
    try {
      await adminService.updateFood(food.id, { isAvailable: !currentAvailable });
      setFoods(prev => prev.map(f => f.id === food.id ? { ...f, available: !currentAvailable } : f));
      toast.success(`${food.name} is now ${!currentAvailable ? 'Available' : 'Sold Out'}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      await adminService.addCategory(catForm);
      toast.success('Category added successfully!');
      setShowCatModal(false);
      setCatForm({ name: '', icon: '🍽️', displayOrder: 99 });
      loadData();
    } catch {
      toast.error('Failed to add category');
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await adminService.deleteCategory(id);
      toast.success('Category deleted');
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch {
      toast.error('Failed to delete category');
    }
  };

  const filteredFoods = foods.filter(food => {
    const matchesSearch = food.name.toLowerCase().includes(search.toLowerCase()) ||
                          (food.description && food.description.toLowerCase().includes(search.toLowerCase()));
    const matchesCat = !selectedCategory || (food.category && food.category.id.toString() === selectedCategory);
    return matchesSearch && matchesCat;
  });

  return (
    <div className="admin-page-container">
      <AdminHeader />

      <main className="admin-content">
        {/* Header Actions Bar */}
        <div className="admin-page-header">
          <div>
            <h2>Menu Catalog Management</h2>
            <p>Manage restaurant food items, categories, pricing, and availability</p>
          </div>
          <div className="header-buttons">
            <button className="admin-btn secondary" onClick={() => setShowCatModal(true)}>
              <FiTag size={16} /> Categories ({categories.length})
            </button>
            <button className="admin-btn primary" onClick={handleOpenAddFood}>
              <FiPlus size={16} /> Add Food Item
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="menu-filter-bar">
          <div className="search-box">
            <FiSearch size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by food name or description..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className="clear-search" onClick={() => setSearch('')}><FiX size={14} /></button>}
          </div>

          <div className="category-select-wrap">
            <FiGrid size={16} className="select-icon" />
            <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Food Table / Grid */}
        {loading ? (
          <div className="admin-loading-state">
            <div className="spinner" style={{ width: 44, height: 44, borderTopColor: '#10B981' }} />
            <p>Loading menu items...</p>
          </div>
        ) : filteredFoods.length === 0 ? (
          <div className="admin-empty-card">
            <span style={{ fontSize: 48 }}>🍽️</span>
            <h3>No Food Items Found</h3>
            <p>Try adjusting your search query or category filter</p>
          </div>
        ) : (
          <div className="food-items-grid">
            {filteredFoods.map(food => {
              const isAvail = food.available ?? food.isAvailable;
              const isVeg = food.veg ?? food.isVeg;
              return (
                <div key={food.id} className={`food-admin-card ${!isAvail ? 'sold-out' : ''}`}>
                  <div className="food-img-container">
                    <img
                      src={food.imageUrl || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'}
                      alt={food.name}
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'; }}
                    />
                    <span className={`veg-badge ${isVeg ? 'veg' : 'non-veg'}`}>
                      {isVeg ? '🟢 VEG' : '🔴 NON-VEG'}
                    </span>
                    {food.bestseller && <span className="tag-badge bestseller">🔥 Bestseller</span>}
                  </div>

                  <div className="food-card-body">
                    <div className="food-category-chip">
                      {food.category?.icon || '🍽️'} {food.category?.name || 'General'}
                    </div>
                    <h3 className="food-title">{food.name}</h3>
                    <p className="food-desc">{food.description || 'No description added'}</p>

                    <div className="food-card-footer">
                      <span className="food-price">₹{food.price}</span>
                      <div className="food-actions">
                        <button
                          className={`toggle-avail-btn ${isAvail ? 'available' : 'unavailable'}`}
                          onClick={() => handleToggleAvailability(food)}
                          title="Toggle In-Stock / Sold Out"
                        >
                          {isAvail ? 'In Stock' : 'Sold Out'}
                        </button>
                        <button
                          className="icon-action-btn edit"
                          onClick={() => handleOpenEditFood(food)}
                          title="Edit Item"
                        >
                          <FiEdit2 size={15} />
                        </button>
                        <button
                          className="icon-action-btn delete"
                          onClick={() => handleDeleteFood(food.id, food.name)}
                          title="Delete Item"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Add / Edit Food Modal */}
      {showFoodModal && (
        <div className="modal-backdrop">
          <div className="modal-card animate-scale-up">
            <div className="modal-header">
              <h3>{editingFood ? 'Edit Food Item' : 'Add New Food Item'}</h3>
              <button className="modal-close-btn" onClick={() => setShowFoodModal(false)}><FiX size={20} /></button>
            </div>

            <form onSubmit={handleSaveFood} className="modal-form">
              <div className="form-group">
                <label>Food Item Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paneer Butter Masala"
                  value={foodForm.name}
                  onChange={e => setFoodForm({ ...foodForm, name: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="249"
                    value={foodForm.price}
                    onChange={e => setFoodForm({ ...foodForm, price: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <select
                    value={foodForm.categoryId}
                    onChange={e => setFoodForm({ ...foodForm, categoryId: e.target.value })}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  placeholder="Short description of ingredients or taste..."
                  value={foodForm.description}
                  onChange={e => setFoodForm({ ...foodForm, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={foodForm.imageUrl}
                  onChange={e => setFoodForm({ ...foodForm, imageUrl: e.target.value })}
                />
              </div>

              <div className="form-row checkboxes">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={foodForm.isVeg}
                    onChange={e => setFoodForm({ ...foodForm, isVeg: e.target.checked })}
                  />
                  <span>Vegetarian Item</span>
                </label>

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={foodForm.isBestseller}
                    onChange={e => setFoodForm({ ...foodForm, isBestseller: e.target.checked })}
                  />
                  <span>Mark as Bestseller 🔥</span>
                </label>

                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={foodForm.isChefSpecial}
                    onChange={e => setFoodForm({ ...foodForm, isChefSpecial: e.target.checked })}
                  />
                  <span>Chef's Special 👨‍🍳</span>
                </label>
              </div>

              <div className="modal-actions">
                <button type="button" className="admin-btn secondary" onClick={() => setShowFoodModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn primary">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Manager Modal */}
      {showCatModal && (
        <div className="modal-backdrop">
          <div className="modal-card animate-scale-up">
            <div className="modal-header">
              <h3>Manage Menu Categories</h3>
              <button className="modal-close-btn" onClick={() => setShowCatModal(false)}><FiX size={20} /></button>
            </div>

            <div className="modal-body">
              {/* Add New Category Form */}
              <form onSubmit={handleSaveCategory} className="add-cat-form">
                <input
                  type="text"
                  placeholder="Category Name (e.g. Desserts)"
                  required
                  value={catForm.name}
                  onChange={e => setCatForm({ ...catForm, name: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Emoji (e.g. 🍰)"
                  style={{ width: '80px', textAlign: 'center' }}
                  value={catForm.icon}
                  onChange={e => setCatForm({ ...catForm, icon: e.target.value })}
                />
                <button type="submit" className="admin-btn primary"><FiPlus size={16} /> Add</button>
              </form>

              {/* Categories List */}
              <div className="categories-list">
                {categories.map(cat => (
                  <div key={cat.id} className="category-item-row">
                    <span className="cat-icon">{cat.icon}</span>
                    <span className="cat-name">{cat.name}</span>
                    <button
                      className="icon-action-btn delete"
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
