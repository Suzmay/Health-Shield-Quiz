Component({
  data: {
    selected: 0,
    "color": "#666666",
    "selectedColor": "#007aff"
  },
  attached() {
  },
  methods: {
    switchTab(e) {
      const data = e.currentTarget.dataset
      const url = data.path
      wx.switchTab({url})
      this.setData({
        selected: data.index
      })
    }
  }
})
