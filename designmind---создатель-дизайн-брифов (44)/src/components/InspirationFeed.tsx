import React from 'react';

interface InspirationItem {
  id: string;
  title: string;
  style: string;
  imageUrl: string;
}

const inspirations: InspirationItem[] = [
  { id: '1', title: 'Минимализм в деталях', style: 'Минимализм', imageUrl: 'https://picsum.photos/seed/minimalism/600/800' },
  { id: '2', title: 'Неоклассика с характером', style: 'Неоклассика', imageUrl: 'https://picsum.photos/seed/neoclassic/600/1000' },
  { id: '3', title: 'Скандинавский лакшери', style: 'Скандинавский', imageUrl: 'https://picsum.photos/seed/scandi/600/700' },
  { id: '4', title: 'Современный лофт', style: 'Лофт', imageUrl: 'https://picsum.photos/seed/loft/600/900' },
  { id: '5', title: 'Уютный прованс', style: 'Прованс', imageUrl: 'https://picsum.photos/seed/provence/600/800' },
  { id: '6', title: 'Хай-тек решение', style: 'Хай-тек', imageUrl: 'https://picsum.photos/seed/hitech/600/1100' },
];

const InspirationFeed: React.FC = () => {
  return (
    <section className="py-20 px-8 bg-white">
      <h2 className="text-4xl font-bold text-[#2C3E50] mb-12 text-center serif">Вдохновение для вашего дома</h2>
      <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
        {inspirations.map((item) => (
          <div key={item.id} className="break-inside-avoid rounded-3xl overflow-hidden group relative">
            <img src={item.imageUrl} alt={item.title} className="w-full object-cover transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-6 text-white">
              <p className="text-xs uppercase tracking-widest opacity-80">{item.style}</p>
              <h3 className="text-xl font-bold">{item.title}</h3>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default InspirationFeed;
