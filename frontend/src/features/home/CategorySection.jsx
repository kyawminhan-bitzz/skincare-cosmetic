import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchCategories } from '../../app/slice/categorySlice';

function CategorySection() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    //  Use publicCategories for homepage (not admin categories)
    const { publicCategories = [], publicFetched: categoriesFetched } = useSelector(state => state.categories);
    const [displayCategories, setDisplayCategories] = useState([]);

    // Only fetch if not already fetched
    useEffect(() => {
        if (publicCategories.length === 0 && !categoriesFetched) {
            dispatch(fetchCategories());
        }
    }, [dispatch, publicCategories.length, categoriesFetched]);

    useEffect(() => {
        if (publicCategories.length > 0) {
            const activeCategories = publicCategories.filter(cat => cat.status === 'Active');
            setDisplayCategories(activeCategories.slice(0, 8));
        }
    }, [publicCategories]);

    const getCategoryIcon = (categoryName) => {
        const name = categoryName.toLowerCase();
        const iconMap = {
            'cleanser': 'fas fa-hand-holding-heart', 'cleansing': 'fas fa-hand-holding-heart',
            'moisturizer': 'fas fa-tint', 'moisturising': 'fas fa-tint',
            'serum': 'fas fa-flask', 'serums': 'fas fa-flask',
            'sunscreen': 'fas fa-sun', 'sunblock': 'fas fa-sun',
            'mask': 'fas fa-smile', 'masks': 'fas fa-smile',
            'toner': 'fas fa-water', 'toners': 'fas fa-water',
            'exfoliator': 'fas fa-brush', 'exfoliating': 'fas fa-brush',
            'eye cream': 'fas fa-eye', 'eye': 'fas fa-eye',
            'face oil': 'fas fa-oil-can', 'oil': 'fas fa-oil-can'
        };
        for (const [key, icon] of Object.entries(iconMap)) {
            if (name.includes(key)) return icon;
        }
        return 'fas fa-gem';
    };

    const handleCategoryClick = (categorySlug, categoryId) => {
        navigate(`/shop?category=${categorySlug || categoryId}`);
    };

    if (categoriesFetched && publicCategories.length === 0) {
        return null;
    }

    if (!categoriesFetched && publicCategories.length === 0) {
        return (
            <section id="categories" className="py-5">
                <div className="container text-center">
                    <div className="spinner-border text-gold" role="status">
                        <span className="visually-hidden">Loading categories...</span>
                    </div>
                </div>
            </section>
        );
    }

    if (displayCategories.length === 0) return null;

    return (
        <section id="categories" className="py-5">
            <div className="container py-5 my-2">
                <div className="text-center mb-5" data-aos="fade-up">
                    <span style={{ color: '#D4A574', letterSpacing: '3px', fontSize: '0.8rem' }}>Shop By</span>
                    <h2 className="display-5" style={{ fontFamily: "'Cormorant Garamond', serif" }}>Categories</h2>
                    <div className="divider mx-auto" style={{ width: '60px', height: '2px', background: '#D4A574', marginTop: '10px' }}></div>
                </div>
                <div className="row g-4 justify-content-center">
                    {displayCategories.map((category) => (
                        <div className="col-md-2 col-6" key={category.id} data-aos="fade-up" data-aos-delay={category.id * 50}>
                            <div className="category-card text-center" onClick={() => handleCategoryClick(category.slug, category.id)} style={{ cursor: 'pointer' }}>
                                <div className="category-icon mx-auto">
                                    <i className={getCategoryIcon(category.name)}></i>
                                </div>
                                <h4 className="mt-3 mb-1">{category.name}</h4>
                                <p className="text-muted small">{category.productCount || 0} Products</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <style jsx>{`
                .category-card { background: white; padding: 1.5rem 1rem; border-radius: 20px; transition: all 0.3s ease; cursor: pointer; border: 1px solid rgba(212, 165, 116, 0.15); }
                .category-card:hover { transform: translateY(-5px); box-shadow: 0 10px 30px rgba(212, 165, 116, 0.15); border-color: #D4A574; }
                .category-icon { width: 60px; height: 60px; background: #F9F5F0; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease; }
                .category-icon i { font-size: 1.5rem; color: #D4A574; }
                .category-card:hover .category-icon { background: #D4A574; }
                .category-card:hover .category-icon i { color: white; }
                .category-card h4 { font-size: 0.9rem; font-weight: 600; color: #2D2A24; }
            `}</style>
        </section>
    );
}

export default CategorySection;