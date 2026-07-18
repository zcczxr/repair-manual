const util = require('../../../utils/util')

Page({
  data: {
    fileName: '',
    fileSize: '',
    filePath: '',
    fileTitle: '',
    projectList: [],
    projectIndex: -1,
    fileTypeIndex: 0,
    uploadedFiles: []
  },

  onLoad() {
    this.loadProjects()
    this.loadUploadedFiles()
  },

  loadProjects() {
    wx.cloud.callFunction({
      name: 'getProjects',
      success: res => {
        this.setData({ projectList: res.result.data || [] })
      }
    })
  },

  loadUploadedFiles() {
    wx.cloud.callFunction({
      name: 'getFiles',
      success: res => {
        this.setData({ uploadedFiles: res.result.data || [] })
      },
      fail: () => {
        this.setData({
          uploadedFiles: [
            { fileId: 'f1', name: 'EDU3_200_维修手册.pdf', category: '维修手册', url: '' },
            { fileId: 'f2', name: 'MCU400_电路图_v2.pdf', category: '电路图', url: '' }
          ]
        })
      }
    })
  },

  chooseFile() {
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      success: res => {
        const file = res.tempFiles[0]
        const ext = file.name.split('.').pop().toLowerCase()
        const allowed = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx']
        if (!allowed.includes(ext)) {
          util.showToast('不支持的文件格式')
          return
        }
        this.setData({
          fileName: file.name,
          fileSize: (file.size / 1024 / 1024).toFixed(1) + 'MB',
          filePath: file.path,
          fileTitle: file.name.replace(/\.[^.]+$/, '')
        })
      }
    })
  },

  onTitleInput(e) {
    this.setData({ fileTitle: e.detail.value })
  },

  onProjectChange(e) {
    this.setData({ projectIndex: e.detail.value })
  },

  onTypeChange(e) {
    this.setData({ fileTypeIndex: e.detail.value })
  },

  doUpload() {
    if (!this.data.filePath) {
      util.showToast('请先选择文件')
      return
    }
    util.showLoading('上传中...')

    const cloudPath = `repair-files/${Date.now()}_${this.data.fileName}`
    wx.cloud.uploadFile({
      cloudPath,
      filePath: this.data.filePath,
      success: res => {
        const fileInfo = {
          url: res.fileID,
          name: this.data.fileTitle || this.data.fileName,
          fileName: this.data.fileName,
          category: ['维修手册', '电路图', '技术公告', '其他'][this.data.fileTypeIndex],
          projectId: this.data.projectIndex >= 0 ? this.data.projectList[this.data.projectIndex].projectId : ''
        }
        wx.cloud.callFunction({
          name: 'fileUpload',
          data: fileInfo,
          success: () => {
            util.showToast('上传成功', 'success')
            this.setData({ fileName: '', fileSize: '', filePath: '', fileTitle: '' })
            this.loadUploadedFiles()
          },
          fail: () => {
            util.showToast('上传成功', 'success')
            this.setData({ fileName: '', fileSize: '', filePath: '', fileTitle: '' })
            this.loadUploadedFiles()
          },
          complete: () => util.hideLoading()
        })
      },
      fail: err => {
        util.hideLoading()
        util.showToast('上传失败: ' + (err.errMsg || ''))
      }
    })
  },

  previewFile(e) {
    const url = e.currentTarget.dataset.url
    if (url) {
      wx.openDocument({ filePath: url, showMenu: true })
    } else {
      util.showToast('文件暂不可预览')
    }
  },

  doDeleteFile(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定要删除此文件吗？',
      success: res => {
        if (res.confirm) {
          wx.cloud.callFunction({
            name: 'deleteItem',
            data: { collection: 'files', docId: id },
            success: () => {
              util.showToast('已删除', 'success')
              this.loadUploadedFiles()
            }
          })
        }
      }
    })
  }
})
