// Firebase Loader - Versão Simplificada
import { db } from './firebase-init.js';
import { collection, onSnapshot, getDocs } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

let unsubscribeProductsRealtime = null;
let activeProductsCollectionPath = '';

const normalizeMarketName = (name) => (name || '').toString().trim().replace(/\s+/g, ' ');
const normalizeMarketKey = (name) => normalizeMarketName(name).toLowerCase();
const normalizeLogoUrl = (logo) => {
    let value = (logo || '').toString().trim();
    if (!value) return '';
    if (!/^https?:\/\//i.test(value) && /^www\./i.test(value)) {
        value = `https://${value}`;
    }
    return value;
};

const dedupeMarketsByName = (markets) => {
    const map = new Map();
    (Array.isArray(markets) ? markets : []).forEach((raw) => {
        const name = normalizeMarketName(raw?.name || raw?.market || '');
        if (!name) return;
        const logo = normalizeLogoUrl(raw?.logo || raw?.logoUrl || raw?.marketLogo || '');
        const key = normalizeMarketKey(name);
        if (!map.has(key)) {
            map.set(key, { id: raw?.id || '', name, logo });
            return;
        }
        const existing = map.get(key);
        if (!existing.logo && logo) existing.logo = logo;
        if (!existing.id && raw?.id) existing.id = raw.id;
    });
    return [...map.values()];
};

async function loadMarketsFromFirebase() {
    try {
        const possibleCollections = [
            'markets',
            'public/data/markets',
            'artifacts/default-app-id/public/data/markets'
        ];

        for (const collectionPath of possibleCollections) {
            try {
                const snapshot = await getDocs(collection(db, collectionPath));
                if (snapshot.empty) continue;

                const remoteMarkets = snapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                const localMarkets = JSON.parse(localStorage.getItem('markets') || '[]');
                const merged = dedupeMarketsByName([...remoteMarkets, ...(Array.isArray(localMarkets) ? localMarkets : [])]);
                localStorage.setItem('markets', JSON.stringify(merged));
                console.log(`💾 ${merged.length} mercados sincronizados do Firebase (${collectionPath})`);
                return merged;
            } catch (error) {
                console.log(`❌ Erro ao carregar mercados em ${collectionPath}:`, error.message);
            }
        }

        return JSON.parse(localStorage.getItem('markets') || '[]');
    } catch (error) {
        console.error('❌ Erro geral ao carregar mercados do Firebase:', error);
        return JSON.parse(localStorage.getItem('markets') || '[]');
    }
}

// Função para carregar produtos do Firebase
async function loadProductsFromFirebase() {
    console.log('🔥 Iniciando carregamento do Firebase...');

    const normalizeDateAdded = (raw, fallback = '') => {
        if (raw === null || raw === undefined || raw === '') return fallback;

        if (typeof raw === 'number' && Number.isFinite(raw)) {
            const ms = raw > 1e12 ? raw : raw * 1000;
            return new Date(ms).toISOString();
        }

        if (typeof raw === 'object') {
            if (typeof raw.toDate === 'function') {
                const dt = raw.toDate();
                if (dt instanceof Date && !Number.isNaN(dt.getTime())) return dt.toISOString();
            }
            if (typeof raw.seconds === 'number') {
                return new Date(raw.seconds * 1000).toISOString();
            }
        }

        const parsed = Date.parse(String(raw));
        if (Number.isFinite(parsed)) return new Date(parsed).toISOString();
        return fallback;
    };

    const mapProductDoc = (doc, existingProduct = null) => {
        const data = doc.data() || {};
        const rawQuantity = data.quantity ?? data.qty ?? data.amount ?? data.size ?? '';
        const quantity = rawQuantity !== undefined && rawQuantity !== null ? String(rawQuantity).trim() : '';
        const rawUnit = data.unit ?? data.measure ?? data.unitOfMeasure ?? '';
        const unit = rawUnit ? String(rawUnit).trim() : '';
        const country = (data.country || data.zone || data.countryOfOrigin || data.origin || '').toString().trim();
        const barcode = (data.barcode || data.ean || data.gtin || '').toString().trim();
        const unitDisplay = quantity && unit ? `${quantity} ${unit}`.trim() : (unit || quantity);

        const existingDate = existingProduct?.dateAdded || '';
        const explicitDate = normalizeDateAdded(
            data.dateAdded ?? data.createdAt ?? data.addedAt ?? data.created_at ?? data.timestamp,
            ''
        );
        const dateAdded = explicitDate || existingDate || new Date().toISOString();

        return {
            id: doc.id,
            name: data.name || 'Produto sem nome',
            brand: data.brand || 'Marca Branca',
            price: data.price?.toString() || '0.00',
            market: data.market || data.supermarket || 'Desconhecido',
            category: data.category || 'Geral',
            imageUrl: data.imageUrl || data.image || "https://png.pngtree.com/png-vector/20241025/ourmid/png-tree-grocery-cart-filled-with-fresh-vegetables-png-image_14162473.png",
            barcode: barcode,
            unit,
            quantity,
            unitDisplay: unitDisplay || '',
            country,
            dateAdded
        };
    };

    const publishProducts = (products, source = 'firebase') => {
        localStorage.setItem('products', JSON.stringify(products));
        console.log(`💾 ${products.length} produtos salvos no localStorage (${source})`);

        const updateInterface = () => {
            if (typeof window.renderProducts === 'function') {
                window.renderProducts();
                console.log(`✅ Interface atualizada com produtos (${source})`);
            }
        };

        updateInterface();
        setTimeout(updateInterface, 100);

        window.dispatchEvent(new CustomEvent('productsLoaded', {
            detail: { products, source }
        }));
    };

    const setupProductsRealtimeListener = (collectionPath) => {
        if (!collectionPath) return;
        if (activeProductsCollectionPath === collectionPath && unsubscribeProductsRealtime) return;

        if (unsubscribeProductsRealtime) {
            try { unsubscribeProductsRealtime(); } catch (_) { /* noop */ }
            unsubscribeProductsRealtime = null;
        }

        activeProductsCollectionPath = collectionPath;

        try {
            unsubscribeProductsRealtime = onSnapshot(collection(db, collectionPath), (snapshot) => {
                const localProducts = JSON.parse(localStorage.getItem('products') || '[]');
                const localMap = new Map((Array.isArray(localProducts) ? localProducts : []).map(p => [String(p.id), p]));

                const products = snapshot.docs.map(doc => {
                    const existing = localMap.get(String(doc.id));
                    return mapProductDoc(doc, existing);
                });

                publishProducts(products, `firebase-realtime:${collectionPath}`);
            }, (error) => {
                console.warn(`⚠️ Listener realtime falhou em ${collectionPath}:`, error?.message || error);
            });

            console.log(`🔁 Realtime ativo para produtos em: ${collectionPath}`);
        } catch (error) {
            console.warn('⚠️ Não foi possível ativar realtime de produtos:', error?.message || error);
        }
    };
    
    try {
        // Tentar diferentes caminhos para encontrar os produtos
        const possibleCollections = [
            'products',
            'public/data/products',
            'artifacts/default-app-id/public/data/products'
        ];
        
        for (const collectionPath of possibleCollections) {
            try {
                console.log(`📡 Tentando coleção: ${collectionPath}`);
                const snapshot = await getDocs(collection(db, collectionPath));
                
                if (!snapshot.empty) {
                    console.log(`✅ Encontrados ${snapshot.docs.length} produtos em: ${collectionPath}`);

                    const localProducts = JSON.parse(localStorage.getItem('products') || '[]');
                    const localMap = new Map((Array.isArray(localProducts) ? localProducts : []).map(p => [String(p.id), p]));
                    const products = snapshot.docs.map(doc => mapProductDoc(doc, localMap.get(String(doc.id))));

                    publishProducts(products, `firebase-initial:${collectionPath}`);
                    setupProductsRealtimeListener(collectionPath);
                    
                    return; // Sucesso, parar aqui
                }
            } catch (error) {
                console.log(`❌ Erro na coleção ${collectionPath}:`, error.message);
            }
        }
        
        // Se chegou aqui, nenhuma coleção funcionou
        console.log('⚠️ Nenhuma coleção de produtos encontrada, criando produtos de exemplo...');
        createFallbackProducts();
        
    } catch (error) {
        console.error('❌ Erro geral no Firebase:', error);
        createFallbackProducts();
    }
}

// Produtos de fallback
function createFallbackProducts() {
    const fallbackProducts = [
        {
            id: 'sample_1',
            name: 'Arroz Carolino',
            brand: 'Marca Branca',
            price: '1.50',
            market: 'Pingo Doce',
            category: 'Cereais',
            imageUrl: 'https://png.pngtree.com/png-vector/20241025/ourmid/png-tree-grocery-cart-filled-with-fresh-vegetables-png-image_14162473.png',
            barcode: '1234567890123',
            quantity: '1',
            unit: 'kg',
            unitDisplay: '1 kg',
            country: ''
        },
        {
            id: 'sample_2',
            name: 'Leite Meio Gordo',
            brand: 'Agros',
            price: '1.20',
            market: 'Continente',
            category: 'Laticínios',
            imageUrl: 'https://png.pngtree.com/png-vector/20241025/ourmid/png-tree-grocery-cart-filled-with-fresh-vegetables-png-image_14162473.png',
            barcode: '1234567890124',
            quantity: '1',
            unit: 'L',
            unitDisplay: '1 L',
            country: ''
        },
        {
            id: 'sample_3',
            name: 'Pão de Forma',
            brand: 'Marca Branca',
            price: '0.85',
            market: 'Pingo Doce',
            category: 'Padaria',
            imageUrl: 'https://png.pngtree.com/png-vector/20241025/ourmid/png-tree-grocery-cart-filled-with-fresh-vegetables-png-image_14162473.png',
            barcode: '1234567890125',
            quantity: '1',
            unit: 'unidade',
            unitDisplay: '1 unidade',
            country: ''
        }
    ];
    
    localStorage.setItem('products', JSON.stringify(fallbackProducts));
    console.log('✅ Produtos de exemplo criados');
    
    // Atualizar interface com múltiplas tentativas
    const updateInterface = () => {
        if (typeof window.renderProducts === 'function') {
            window.renderProducts();
            console.log('✅ Interface atualizada com produtos de exemplo');
        } else {
            console.log('⚠️ window.renderProducts não disponível para fallback');
        }
    };
    
    // Tentar múltiplas vezes
    updateInterface();
    setTimeout(updateInterface, 100);
    setTimeout(updateInterface, 500);
    setTimeout(updateInterface, 1000);
}

// Função para verificar se deve carregar produtos
function shouldLoadProducts() {
    const existingProducts = localStorage.getItem('products');
    if (!existingProducts) {
        console.log('📦 Nenhum produto no localStorage, carregando...');
        return true;
    }
    
    try {
        const products = JSON.parse(existingProducts);
        if (!products || products.length === 0) {
            console.log('📦 Lista de produtos vazia, carregando...');
            return true;
        }
        console.log(`📦 Já existem ${products.length} produtos no localStorage`);
        return false;
    } catch (error) {
        console.log('📦 Erro ao ler produtos existentes, recarregando...', error);
        return true;
    }
}

// Múltiplas tentativas de inicialização
function initializeFirebaseLoader() {
    console.log('🚀 Firebase Loader iniciando...');
    
    // Carregar sempre, independente de existir no localStorage
    loadProductsFromFirebase();
    loadMarketsFromFirebase();
}

// Tentar múltiplas formas de inicialização
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeFirebaseLoader);
} else {
    // DOM já carregado
    initializeFirebaseLoader();
}

// Backup: tentar após um delay também
setTimeout(() => {
    console.log('⏰ Tentativa de backup do Firebase Loader...');
    if (shouldLoadProducts()) {
        loadProductsFromFirebase();
    }
    loadMarketsFromFirebase();
}, 1000);

// Backup adicional: tentar quando a janela carregar completamente
window.addEventListener('load', () => {
    console.log('🌐 Window load - verificando produtos...');
    if (shouldLoadProducts()) {
        setTimeout(() => {
            loadProductsFromFirebase();
        }, 200);
    }
    setTimeout(() => {
        loadMarketsFromFirebase();
    }, 250);
});

export { loadProductsFromFirebase, loadMarketsFromFirebase };