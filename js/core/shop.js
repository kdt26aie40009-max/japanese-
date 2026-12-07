/**
 * アイテムショップ：購入・装備。商品は data/shop.js。
 * 見た目を変えるだけで、学習の有利・不利には関係しない。
 */
(function () {
  'use strict';

  const S = () => IJC.Store.state;

  const Shop = {
    items(type) {
      const all = IJC.data.shop.items;
      return type ? all.filter((x) => x.type === type) : all;
    },

    item(id) {
      return IJC.data.shop.items.find((x) => x.id === id) || null;
    },

    owns(id) {
      return S().shop.owned.includes(id);
    },

    /** 装備中か */
    isEquipped(item) {
      if (item.type === 'title') return S().profile.title === 'item:' + item.id;
      return S().shop.equipped[item.type] === item.id;
    },

    /** 買う（コインが足りない・もう持っているときは false） */
    buy(id) {
      const item = Shop.item(id);
      if (!item || Shop.owns(id)) return { ok: false, reason: 'owned' };
      if (IJC.Coins.balance() < item.price) return { ok: false, reason: 'coins' };
      if (!IJC.Coins.spend(item.price, { type: 'shop', id }, false)) return { ok: false, reason: 'coins' };
      S().shop.owned.push(id);
      IJC.Store.save();
      return { ok: true };
    },

    equip(id) {
      const item = Shop.item(id);
      if (!item || !Shop.owns(id)) return false;
      if (item.type === 'title') S().profile.title = 'item:' + id;
      else S().shop.equipped[item.type] = id;
      IJC.Store.save();
      IJC.applySettings();
      return true;
    },

    unequip(type) {
      if (type === 'title') {
        if (S().profile.title.startsWith('item:')) S().profile.title = '';
      } else {
        delete S().shop.equipped[type];
      }
      IJC.Store.save();
      IJC.applySettings();
    },

    /** 装備中のアイテムの値（なければ ''） */
    value(type) {
      const id = S().shop.equipped[type];
      const item = id && Shop.owns(id) ? Shop.item(id) : null;
      return item ? item.value : '';
    }
  };

  IJC.Shop = Shop;
  IJC.shopValue = Shop.value;
})();
