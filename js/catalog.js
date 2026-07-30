document.addEventListener('DOMContentLoaded', () => {
  initCatalogFilters();
  initTourModal();
});

const tours = {
  1: {
    title: 'Храмовый комплекс Аюттхая',
    image: 'https://images.unsplash.com/photo-1563492065599-3520f775eeed?w=800&q=80',
    price: '3 500',
    duration: '1 день',
    rating: '4.9',
    description: 'Экскурсия по древней столице Таиланда с посещением главных храмовых комплексов, включая Ват Махатхат с знаменитой головой Будды в корнях дерева. Профессиональный русскоязычный гид, трансфер из Бангкока и обед в традиционном ресторане.'
  },
  2: {
    title: 'Плавучий рынок Дамnoen Saduak',
    image: 'https://images.unsplash.com/photo-1528183429752-a97d0bf99b5a?w=800&q=80',
    price: '2 800',
    duration: 'полдня',
    rating: '4.7',
    description: 'Посетите знаменитый плавучий рынок на длиннохвостых лодках. Утренний визит для лучших фото, дегустация тропических фруктов и местных блюд. Трансфер из отеля включён.'
  },
  3: {
    title: 'Джунгли Кhao Sok',
    image: 'https://images.unsplash.com/photo-1552465011-b85e21bf76e5?w=800&q=80',
    price: '5 200',
    duration: '2 дня',
    rating: '4.8',
    description: 'Двухдневный тур в один из древнейших тропических лесов мира. Ночёвка в плавучем бунгalo, каякинг, треккинг и наблюдение за дикой природой.'
  },
  4: {
    title: 'Залив Халонг',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800&q=80',
    price: '6 800',
    duration: '2 дня',
    rating: '4.9',
    description: 'Круиз по изумрудным водам залива Халонг — объекту UNESCO. Ночёвка на борту, каякинг среди известняковых скал, посещение пещер и свежие морепродукты.'
  },
  5: {
    title: 'Рисовые террасы Бали',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80',
    price: '4 500',
    duration: '1 день',
    rating: '4.8',
    description: 'Путешествие к живописным рисовым террасам Тегаллаланг и Jatiluwih. Посещение храма Ulun Danu, дегустация кофе люwak и мастер-класс по приготовлению nasi goreng.'
  },
  6: {
    title: 'Снorkeling на Similan',
    image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80',
    price: '4 200',
    duration: '1 день',
    rating: '4.9',
    description: 'Однодневная поездка на архipelago Similan — рай для любителей сноркeling. Кристально чистая вода, коралловые рифы и разнообразная морская фауна.'
  },
  7: {
    title: 'Старый квартал Ханоя',
    image: 'https://images.unsplash.com/photo-1583417319070-4a69db38fa8f?w=800&q=80',
    price: '2 200',
    duration: 'полдня',
    rating: '4.6',
    description: 'Прогулка по историческому центру Ханоя: 36 улиц, храм Литературы, озеро Возвращённого меча. Дегустация уличной еды и кофе на яичной основе.'
  },
  8: {
    title: 'Вулкан Бatur',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    price: '3 800',
    duration: '1 день',
    rating: '4.7',
    description: 'Ранний подъём на вулкан Batur для встречи рассвета. Завтрак на вершине с видом на озеро, горячие источники и посещение кофейной плантации.'
  },
  9: {
    title: 'Мальдивы — остров Maafushi',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800&q=80',
    price: '12 500',
    duration: '3 дня',
    rating: '5.0',
    description: 'Трёхдневный тур на местный остров Maafushi. Сноркeling с mantами, рыбалка на закате, белоснежные пляжи и уютный guesthouse.'
  },
  10: {
    title: 'Ночной рынок Чианг Май',
    image: 'https://images.unsplash.com/photo-1528188526454-00174bb21636?w=800&q=80',
    price: '1 800',
    duration: 'вечер',
    rating: '4.5',
    description: 'Вечерняя экскурсия по знаменитому Sunday Walking Street. Шоппинг handmade-сувениров, уличная еда, массаж и атмосфера северного Таиланда.'
  },
  11: {
    title: 'Национальный парк Кhao Yai',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80',
    price: '4 800',
    duration: '1 день',
    rating: '4.7',
    description: 'Сafari в первом национальном парке Таиланда. Наблюдение за слонами, обезьянами и птицами. Waterfall Haew Narok и пикник на природе.'
  },
  12: {
    title: 'Хойан — город фонарей',
    image: 'https://images.unsplash.com/photo-1559592410-7c0c6280bc7f?w=800&q=80',
    price: '3 200',
    duration: '1 день',
    rating: '4.8',
    description: 'Прогулка по UNESCO-городу Hoi An. Custom tailoring, release фонариков на реку, ancient town и кулинарный мастер-класс.'
  }
};

function initCatalogFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.catalog-card');

  if (!filterBtns.length || !cards.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.dataset.filter;
      const maxPrice = btn.dataset.price;

      cards.forEach(card => {
        const cardCategory = card.dataset.category;
        const cardPrice = parseInt(card.dataset.price, 10);

        let show = true;

        if (category && category !== 'all' && cardCategory !== category) {
          show = false;
        }

        if (maxPrice && cardPrice > parseInt(maxPrice, 10)) {
          show = false;
        }

        card.style.display = show ? '' : 'none';
      });
    });
  });
}

function initTourModal() {
  const overlay = document.getElementById('tourModal');
  if (!overlay) return;

  const closeBtn = overlay.querySelector('.modal__close');

  document.querySelectorAll('[data-tour]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tour;
      const tour = tours[id];
      if (!tour) return;

      overlay.querySelector('.modal__header img').src = tour.image;
      overlay.querySelector('.modal__header img').alt = tour.title;
      overlay.querySelector('.modal__body h3').textContent = tour.title;
      overlay.querySelector('.modal__body p').textContent = tour.description;
      overlay.querySelector('.modal__price').textContent = tour.price + ' ฿';
      overlay.querySelector('.modal__duration').textContent = tour.duration;
      overlay.querySelector('.modal__rating').textContent = '★ ' + tour.rating;

      overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeModal() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}
