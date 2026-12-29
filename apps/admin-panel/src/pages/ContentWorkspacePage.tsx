import { FormatTextarea, Pill, SectionCard } from '@flower-marketplace/frontend-core'
import { useEffect, useMemo, useRef, useState } from 'react'
import { LoadableState } from '../components/LoadableState'
import { useNoticeEffect } from '../components/NoticeCenter'
import { adminApi } from '../lib/api'
import {
  countRelatedArticles,
  formatBooleanLabel,
  formatJalaliDate,
  formatPersianNumber,
  getArticleAuthor,
  getArticleCategory,
  getArticleStatusLabel,
  getArticleTagIds,
  getArticleTags,
  getArticleTitle,
  normalizeSlug,
  toContentRecord,
  translateContentAuditType,
} from '../lib/content'
import { readText, toArray } from '../lib/normalize'
import type { AuthSession } from '../lib/session'

type ContentWorkspacePageProps = {
  session: AuthSession
  mode: 'create' | 'edit'
  articleId: string | null
  onBack: () => void
}

type ContentRecord = Record<string, unknown>

type CarouselSource = 'category' | 'productType' | 'element'

type CarouselDialogState = {
  source: CarouselSource
  key: string
  limit: string
  title: string
}

type ContentImageDialogState = {
  url: string
  alt: string
  uploading: boolean
}

function createEmptyContentImageDialog(): ContentImageDialogState {
  return {
    url: '',
    alt: '',
    uploading: false,
  }
}

function createEmptyCarouselDialog(): CarouselDialogState {
  return {
    source: 'category',
    key: '',
    limit: '8',
    title: '',
  }
}

function buildCarouselToken(form: CarouselDialogState) {
  const keyAttr =
    form.source === 'category'
      ? `category="${form.key.trim()}"`
      : form.source === 'productType'
        ? `productType="${form.key.trim()}"`
        : `element="${form.key.trim()}"`
  const limitAttr = `limit="${Number(form.limit) > 0 ? Number(form.limit) : 8}"`
  const titleAttr = form.title.trim() ? ` title="${form.title.trim()}"` : ''
  return `<p>[products type="${form.source}" ${keyAttr} ${limitAttr}${titleAttr}]</p>`
}

type ArticleFaqRecord = Record<string, unknown>

type ArticleFaqFormState = {
  question: string
  answer: string
  sortOrder: string
  isActive: boolean
}

function createEmptyArticleFaqForm(): ArticleFaqFormState {
  return {
    question: '',
    answer: '',
    sortOrder: '0',
    isActive: true,
  }
}

type ArticleFormState = {
  title: string
  slug: string
  excerpt: string
  coverImage: string
  coverImageAlt: string
  focusKeyword: string
  seoNotes: string
  content: string
  status: 'DRAFT' | 'PUBLISHED'
  authorId: string
  categoryId: string
  tagIds: string[]
  metaTitle: string
  metaDescription: string
  canonicalUrl: string
  robotsIndex: boolean
  robotsFollow: boolean
  ogTitle: string
  ogDescription: string
  ogImage: string
}

type CategoryFormState = {
  title: string
  slug: string
  description: string
  introText: string
  parentId: string
  coverImage: string
  metaTitle: string
  metaDescription: string
  canonicalUrl: string
  robotsIndex: boolean
  robotsFollow: boolean
  ogTitle: string
  ogDescription: string
  ogImage: string
}

type TagFormState = {
  title: string
  slug: string
  description: string
  introText: string
  metaTitle: string
  metaDescription: string
  canonicalUrl: string
  robotsIndex: boolean
  robotsFollow: boolean
  ogTitle: string
  ogDescription: string
  ogImage: string
}

type AuthorFormState = {
  name: string
  slug: string
  bio: string
  seoBio: string
  avatarImage: string
  isActive: boolean
  userId: string
}

type ContentAccordionKey =
  | 'taxonomy'
  | 'seo'
  | 'preview'
  | 'signals'
  | 'faq'
  | 'manager'
  | 'author'
  | 'audits'
  | 'categoryManager'
  | 'tagManager'

function createEmptyArticleForm(): ArticleFormState {
  return {
    title: '',
    slug: '',
    excerpt: '',
    coverImage: '',
    coverImageAlt: '',
    focusKeyword: '',
    seoNotes: '',
    content: '<p></p>',
    status: 'DRAFT',
    authorId: '',
    categoryId: '',
    tagIds: [],
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    robotsIndex: true,
    robotsFollow: true,
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
  }
}

function createEmptyCategoryForm(): CategoryFormState {
  return {
    title: '',
    slug: '',
    description: '',
    introText: '',
    parentId: '',
    coverImage: '',
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    robotsIndex: true,
    robotsFollow: true,
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
  }
}

function createEmptyTagForm(): TagFormState {
  return {
    title: '',
    slug: '',
    description: '',
    introText: '',
    metaTitle: '',
    metaDescription: '',
    canonicalUrl: '',
    robotsIndex: true,
    robotsFollow: true,
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
  }
}

function createEmptyAuthorForm(): AuthorFormState {
  return {
    name: '',
    slug: '',
    bio: '',
    seoBio: '',
    avatarImage: '',
    isActive: true,
    userId: '',
  }
}

function toOptionalNumber(value: string) {
  const parsed = Number(value)
  return Number.isNaN(parsed) || parsed <= 0 ? undefined : parsed
}

function toOptionalText(value: string) {
  const normalized = value.trim()
  return normalized === '' ? undefined : normalized
}

function stripHtml(html: string) {
  if (typeof document === 'undefined') {
    return html.replace(/<[^>]+>/g, ' ')
  }

  const temp = document.createElement('div')
  temp.innerHTML = html
  return temp.textContent || temp.innerText || ''
}

function countMatches(text: string, pattern: RegExp) {
  return (text.match(pattern) || []).length
}

function clampText(value: string, maxLength: number) {
  if (value.length <= maxLength) return value
  return `${value.slice(0, maxLength).trim()}...`
}

function buildSearchSnippetTitle(title: string, metaTitle: string) {
  return metaTitle.trim() || title.trim() || 'عنوان مقاله'
}

function buildSearchSnippetDescription(excerpt: string, metaDescription: string, contentText: string) {
  if (metaDescription.trim()) return metaDescription.trim()
  if (excerpt.trim()) return excerpt.trim()
  if (contentText.trim()) return clampText(contentText.trim(), 160)
  return 'توضیح متا یا خلاصه کوتاه هنوز تکمیل نشده است.'
}

function mapArticleToForm(article: ContentRecord): ArticleFormState {
  return {
    title: readText(article, ['title'], ''),
    slug: readText(article, ['slug'], ''),
    excerpt: readText(article, ['excerpt'], ''),
    coverImage: readText(article, ['coverImage'], ''),
    coverImageAlt: readText(article, ['coverImageAlt'], ''),
    focusKeyword: readText(article, ['focusKeyword'], ''),
    seoNotes: readText(article, ['seoNotes'], ''),
    content: readText(article, ['content'], '<p></p>'),
    status: readText(article, ['status'], 'DRAFT') === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
    authorId: readText(article, ['authorId'], ''),
    categoryId: readText(article, ['categoryId'], ''),
    tagIds: getArticleTagIds(article).map((item) => String(item)),
    metaTitle: readText(article, ['metaTitle'], ''),
    metaDescription: readText(article, ['metaDescription'], ''),
    canonicalUrl: readText(article, ['canonicalUrl'], ''),
    robotsIndex: typeof article.robotsIndex === 'boolean' ? article.robotsIndex : true,
    robotsFollow: typeof article.robotsFollow === 'boolean' ? article.robotsFollow : true,
    ogTitle: readText(article, ['ogTitle'], ''),
    ogDescription: readText(article, ['ogDescription'], ''),
    ogImage: readText(article, ['ogImage'], ''),
  }
}

function mapCategoryToForm(category: ContentRecord): CategoryFormState {
  return {
    title: readText(category, ['title'], ''),
    slug: readText(category, ['slug'], ''),
    description: readText(category, ['description'], ''),
    introText: readText(category, ['introText'], ''),
    parentId: readText(category, ['parentId'], ''),
    coverImage: readText(category, ['coverImage'], ''),
    metaTitle: readText(category, ['metaTitle'], ''),
    metaDescription: readText(category, ['metaDescription'], ''),
    canonicalUrl: readText(category, ['canonicalUrl'], ''),
    robotsIndex: typeof category.robotsIndex === 'boolean' ? category.robotsIndex : true,
    robotsFollow: typeof category.robotsFollow === 'boolean' ? category.robotsFollow : true,
    ogTitle: readText(category, ['ogTitle'], ''),
    ogDescription: readText(category, ['ogDescription'], ''),
    ogImage: readText(category, ['ogImage'], ''),
  }
}

function mapTagToForm(tag: ContentRecord): TagFormState {
  return {
    title: readText(tag, ['title'], ''),
    slug: readText(tag, ['slug'], ''),
    description: readText(tag, ['description'], ''),
    introText: readText(tag, ['introText'], ''),
    metaTitle: readText(tag, ['metaTitle'], ''),
    metaDescription: readText(tag, ['metaDescription'], ''),
    canonicalUrl: readText(tag, ['canonicalUrl'], ''),
    robotsIndex: typeof tag.robotsIndex === 'boolean' ? tag.robotsIndex : true,
    robotsFollow: typeof tag.robotsFollow === 'boolean' ? tag.robotsFollow : true,
    ogTitle: readText(tag, ['ogTitle'], ''),
    ogDescription: readText(tag, ['ogDescription'], ''),
    ogImage: readText(tag, ['ogImage'], ''),
  }
}

function mapAuthorToForm(author: ContentRecord): AuthorFormState {
  return {
    name: readText(author, ['name'], ''),
    slug: readText(author, ['slug'], ''),
    bio: readText(author, ['bio'], ''),
    seoBio: readText(author, ['seoBio'], ''),
    avatarImage: readText(author, ['avatarImage'], ''),
    isActive: typeof author.isActive === 'boolean' ? author.isActive : true,
    userId: readText(author, ['userId'], ''),
  }
}

export function ContentWorkspacePage({ session, mode, articleId, onBack }: ContentWorkspacePageProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  useNoticeEffect(submitMessage, 'success')
  const [referenceVersion, setReferenceVersion] = useState(0)
  const [editorMode, setEditorMode] = useState<'create' | 'edit'>(mode)
  const [currentArticleId, setCurrentArticleId] = useState<string | null>(articleId)
  const [articleDetail, setArticleDetail] = useState<ContentRecord | null>(null)
  const [categories, setCategories] = useState<ContentRecord[]>([])
  const [tags, setTags] = useState<ContentRecord[]>([])
  const [authors, setAuthors] = useState<ContentRecord[]>([])
  const [audits, setAudits] = useState<ContentRecord[]>([])
  const [productCategories, setProductCategories] = useState<ContentRecord[]>([])
  const [productTypes, setProductTypes] = useState<ContentRecord[]>([])
  const [productElements, setProductElements] = useState<ContentRecord[]>([])
  const [carouselDialog, setCarouselDialog] = useState<CarouselDialogState>(() => createEmptyCarouselDialog())
  const [isCarouselDialogOpen, setIsCarouselDialogOpen] = useState(false)
  const carouselInsertRef = useRef<((content: string) => void) | null>(null)
  const [contentImageDialog, setContentImageDialog] = useState<ContentImageDialogState>(() => createEmptyContentImageDialog())
  const [isContentImageDialogOpen, setIsContentImageDialogOpen] = useState(false)
  const contentImageInsertRef = useRef<((content: string) => void) | null>(null)
  const contentImageInputRef = useRef<HTMLInputElement | null>(null)
  const [articleForm, setArticleForm] = useState<ArticleFormState>(() => createEmptyArticleForm())
  const [articleFaqs, setArticleFaqs] = useState<ArticleFaqRecord[]>([])
  const [faqForm, setFaqForm] = useState<ArticleFaqFormState>(() => createEmptyArticleFaqForm())
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null)
  const [faqSubmitting, setFaqSubmitting] = useState(false)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('new')
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>(() => createEmptyCategoryForm())
  const [selectedTagId, setSelectedTagId] = useState<string>('new')
  const [tagForm, setTagForm] = useState<TagFormState>(() => createEmptyTagForm())
  const [selectedAuthorId, setSelectedAuthorId] = useState<string>('new')
  const [authorForm, setAuthorForm] = useState<AuthorFormState>(() => createEmptyAuthorForm())
  const [uploadingImageTarget, setUploadingImageTarget] = useState<string | null>(null)
  const imageInputRef = useRef<HTMLInputElement | null>(null)
  const [openSections, setOpenSections] = useState<Record<ContentAccordionKey, boolean>>({
    taxonomy: false,
    seo: false,
    preview: false,
    signals: false,
    faq: false,
    manager: false,
    author: false,
    audits: false,
    categoryManager: false,
    tagManager: false,
  })

  useEffect(() => {
    setEditorMode(mode)
    setCurrentArticleId(articleId)
    setSubmitMessage(null)
  }, [articleId, mode])

  useEffect(() => {
    let active = true

    async function loadWorkspace() {
      setError(null)

      try {
        const [categoriesPayload, tagsPayload, authorsPayload, auditsPayload, articlePayload, productCategoriesPayload, productTypesPayload, productElementsPayload] = await Promise.all([
          adminApi.getArticleCategories(session),
          adminApi.getArticleTags(session),
          adminApi.getAuthors(session),
          adminApi.getContentAudits(session),
          currentArticleId ? adminApi.getArticleDetail(session, currentArticleId) : Promise.resolve(null),
          adminApi.getCategories(session),
          adminApi.getProductTypes(session),
          adminApi.getProductElements(session),
        ])

        if (!active) return

        const nextCategories = toArray(categoriesPayload)
        const nextTags = toArray(tagsPayload)
        const nextAuthors = toArray(authorsPayload)

        setCategories(nextCategories)
        setTags(nextTags)
        setAuthors(nextAuthors)
        setAudits(toArray(auditsPayload))
        setProductCategories(toArray(productCategoriesPayload))
        setProductTypes(toArray(productTypesPayload))
        setProductElements(toArray(productElementsPayload))

        if (currentArticleId && articlePayload) {
          const articleRecord = toContentRecord(articlePayload)
          setArticleDetail(articleRecord)
          setArticleForm(mapArticleToForm(articleRecord))
          setArticleFaqs(toArray(articleRecord.faqs))
        } else {
          setArticleDetail(null)
          setArticleFaqs([])
          setArticleForm((previous) => {
            const empty = createEmptyArticleForm()
            return {
              ...empty,
              authorId: previous.authorId || readText(nextAuthors[0] ?? {}, ['id'], ''),
              categoryId: previous.categoryId || readText(nextCategories[0] ?? {}, ['id'], ''),
            }
          })
        }

        setSelectedCategoryId((previous) => {
          if (previous !== 'new' && nextCategories.some((item) => readText(item, ['id'], '') === previous)) {
            return previous
          }
          return 'new'
        })

        setSelectedTagId((previous) => {
          if (previous !== 'new' && nextTags.some((item) => readText(item, ['id'], '') === previous)) {
            return previous
          }
          return 'new'
        })

        setSelectedAuthorId((previous) => {
          if (previous !== 'new' && nextAuthors.some((item) => readText(item, ['id'], '') === previous)) {
            return previous
          }
          return 'new'
        })
      } catch (loadError) {
        if (!active) return
        setError(loadError instanceof Error ? loadError.message : 'خطا در بارگذاری میزکار محتوا')
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadWorkspace()
    return () => {
      active = false
    }
  }, [currentArticleId, referenceVersion, session])

  useEffect(() => {
    if (selectedCategoryId === 'new') {
      setCategoryForm(createEmptyCategoryForm())
      return
    }

    const category = categories.find((item) => readText(item, ['id'], '') === selectedCategoryId)
    if (category) {
      setCategoryForm(mapCategoryToForm(category))
    }
  }, [categories, selectedCategoryId])

  useEffect(() => {
    if (selectedTagId === 'new') {
      setTagForm(createEmptyTagForm())
      return
    }

    const tag = tags.find((item) => readText(item, ['id'], '') === selectedTagId)
    if (tag) {
      setTagForm(mapTagToForm(tag))
    }
  }, [selectedTagId, tags])

  useEffect(() => {
    if (selectedAuthorId === 'new') {
      setAuthorForm(createEmptyAuthorForm())
      return
    }

    const author = authors.find((item) => readText(item, ['id'], '') === selectedAuthorId)
    if (author) {
      setAuthorForm(mapAuthorToForm(author))
    }
  }, [authors, selectedAuthorId])

  const selectedCategoryRecord = useMemo(
    () => categories.find((item) => readText(item, ['id'], '') === selectedCategoryId) ?? null,
    [categories, selectedCategoryId],
  )

  const selectedTagRecord = useMemo(
    () => tags.find((item) => readText(item, ['id'], '') === selectedTagId) ?? null,
    [selectedTagId, tags],
  )

  const selectedAuthorRecord = useMemo(
    () => authors.find((item) => readText(item, ['id'], '') === selectedAuthorId) ?? null,
    [authors, selectedAuthorId],
  )

  const contentPlainText = useMemo(() => stripHtml(articleForm.content).replace(/\s+/g, ' ').trim(), [articleForm.content])
  const wordCount = useMemo(() => (contentPlainText ? contentPlainText.split(' ').filter(Boolean).length : 0), [contentPlainText])
  const h2Count = useMemo(() => countMatches(articleForm.content, /<h2\b/gi), [articleForm.content])
  const internalLinkCount = useMemo(() => countMatches(articleForm.content, /href="(\/|https?:\/\/[^\"]*?(blog|products))/gi), [articleForm.content])
  const editorSignals = useMemo(
    () => [
      { label: 'تعداد کلمات', value: formatPersianNumber(wordCount) },
      { label: 'H2', value: formatPersianNumber(h2Count) },
      { label: 'لینک داخلی', value: formatPersianNumber(internalLinkCount) },
      { label: 'برچسب‌های انتخابی', value: formatPersianNumber(articleForm.tagIds.length) },
    ],
    [articleForm.tagIds.length, h2Count, internalLinkCount, wordCount],
  )

  const seoChecklist = useMemo(
    () => [
      {
        label: 'عنوان متا',
        value: articleForm.metaTitle.trim() ? `${formatPersianNumber(articleForm.metaTitle.trim().length)} کاراکتر` : 'نیازمند تکمیل',
      },
      {
        label: 'توضیح متا',
        value: articleForm.metaDescription.trim() ? `${formatPersianNumber(articleForm.metaDescription.trim().length)} کاراکتر` : 'نیازمند تکمیل',
      },
      {
        label: 'کلیدواژه کانونی',
        value: articleForm.focusKeyword.trim() ? articleForm.focusKeyword : 'نیازمند تعریف',
      },
      {
        label: 'نشانی یکتا',
        value: articleForm.canonicalUrl.trim() ? 'تنظیم شده' : 'پیش‌فرض سامانه',
      },
    ],
    [articleForm.canonicalUrl, articleForm.focusKeyword, articleForm.metaDescription, articleForm.metaTitle],
  )

  const searchPreview = useMemo(
    () => ({
      title: buildSearchSnippetTitle(articleForm.title, articleForm.metaTitle),
      description: buildSearchSnippetDescription(articleForm.excerpt, articleForm.metaDescription, contentPlainText),
      slug: articleForm.slug.trim() || 'article-slug',
    }),
    [articleForm.excerpt, articleForm.metaDescription, articleForm.metaTitle, articleForm.slug, articleForm.title, contentPlainText],
  )

  const categoryChecklist = useMemo(
    () => [
      {
        label: 'اسلاگ',
        value: categoryForm.slug.trim() ? 'آماده' : 'خالی',
      },
      {
        label: 'متای سئو',
        value: categoryForm.metaTitle.trim() || categoryForm.metaDescription.trim() ? 'تنظیم شده' : 'نیازمند تکمیل',
      },
      {
        label: 'ساختار',
        value: categoryForm.parentId ? 'زیرمجموعه' : 'ریشه',
      },
    ],
    [categoryForm.metaDescription, categoryForm.metaTitle, categoryForm.parentId, categoryForm.slug],
  )

  const tagChecklist = useMemo(
    () => [
      {
        label: 'اسلاگ',
        value: tagForm.slug.trim() ? 'آماده' : 'خالی',
      },
      {
        label: 'متای سئو',
        value: tagForm.metaTitle.trim() || tagForm.metaDescription.trim() ? 'تنظیم شده' : 'نیازمند تکمیل',
      },
      {
        label: 'متن معرفی',
        value: tagForm.introText.trim() ? 'ثبت شده' : 'خالی',
      },
    ],
    [tagForm.introText, tagForm.metaDescription, tagForm.metaTitle, tagForm.slug],
  )

  const authorChecklist = useMemo(
    () => [
      {
        label: 'اسلاگ',
        value: authorForm.slug.trim() ? 'آماده' : 'خالی',
      },
      {
        label: 'پروفایل سئو',
        value: authorForm.seoBio.trim() ? 'ثبت شده' : 'نیازمند تکمیل',
      },
      {
        label: 'اتصال کاربری',
        value: authorForm.userId.trim() ? `شناسه ${formatPersianNumber(authorForm.userId)}` : 'بدون اتصال',
      },
    ],
    [authorForm.seoBio, authorForm.slug, authorForm.userId],
  )

  const workspaceMeta = useMemo(
    () => [
      { label: 'حالت', value: editorMode === 'edit' ? 'ویرایش مقاله' : 'ساخت مقاله جدید' },
      { label: 'وضعیت', value: articleDetail ? getArticleStatusLabel(articleDetail) : editorMode === 'create' ? 'پیش‌نویس جدید' : '—' },
      { label: 'انتشار', value: articleDetail ? formatJalaliDate(articleDetail.publishedAt, true) : 'هنوز منتشر نشده' },
      { label: 'نویسنده', value: articleDetail ? getArticleAuthor(articleDetail) : 'هنوز انتخاب نشده' },
      { label: 'دسته‌بندی', value: articleDetail ? getArticleCategory(articleDetail) : 'هنوز انتخاب نشده' },
      {
        label: 'ربات‌ها',
        value: `${formatBooleanLabel(articleForm.robotsIndex)} / ${formatBooleanLabel(articleForm.robotsFollow)}`,
      },
    ],
    [articleDetail, articleForm.robotsFollow, articleForm.robotsIndex, editorMode],
  )

  const auditPreview = useMemo(
    () =>
      audits.slice(0, 4).map((item) => ({
        id: `${readText(item, ['type'], 'audit')}-${readText(item, ['count'], '0')}`,
        title: translateContentAuditType(readText(item, ['type'], '')),
        detail: readText(item, ['message'], 'مورد خاصی برای نمایش ثبت نشده است.'),
        count: formatPersianNumber(readText(item, ['count'], '0')),
      })),
    [audits],
  )

  function updateArticleForm<Key extends keyof ArticleFormState>(key: Key, value: ArticleFormState[Key]) {
    setArticleForm((current) => ({ ...current, [key]: value }))
  }

  function updateCategoryForm<Key extends keyof CategoryFormState>(key: Key, value: CategoryFormState[Key]) {
    setCategoryForm((current) => ({ ...current, [key]: value }))
  }

  function updateTagForm<Key extends keyof TagFormState>(key: Key, value: TagFormState[Key]) {
    setTagForm((current) => ({ ...current, [key]: value }))
  }

  function updateAuthorForm<Key extends keyof AuthorFormState>(key: Key, value: AuthorFormState[Key]) {
    setAuthorForm((current) => ({ ...current, [key]: value }))
  }

  function openImagePicker(target: string) {
    setUploadingImageTarget(target)
    imageInputRef.current?.click()
  }

  function getImagePreview(url: string) {
    return url.trim()
  }

  async function handleImageChoose(fileList: FileList | null) {
    const file = fileList?.[0]
    const target = uploadingImageTarget
    if (!file || !target) return

    setError(null)

    try {
      const uploaded = await adminApi.uploadProductImage(session, file)
      const originalUrl = uploaded.url
      const thumbUrl = uploaded.variants?.thumbnail?.url ?? uploaded.variants?.medium?.url ?? originalUrl

      if (target === 'article:coverImage') {
        updateArticleForm('coverImage', originalUrl)
      }

      if (target === 'article:ogImage') {
        updateArticleForm('ogImage', originalUrl)
      }

      if (target === 'article:excerptPreviewImage') {
        updateArticleForm('ogImage', thumbUrl)
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'آپلود تصویر ناموفق بود')
    } finally {
      setUploadingImageTarget(null)
      if (imageInputRef.current) {
        imageInputRef.current.value = ''
      }
    }
  }

  function toggleTag(tagId: string) {
    setArticleForm((current) => ({
      ...current,
      tagIds: current.tagIds.includes(tagId)
        ? current.tagIds.filter((item) => item !== tagId)
        : [...current.tagIds, tagId],
    }))
  }

  function toggleSection(section: ContentAccordionKey) {
    setOpenSections((current) => ({
      ...current,
      [section]: !current[section],
    }))
  }

  async function handleArticleSubmit(nextStatus?: 'DRAFT' | 'PUBLISHED') {
    if (!articleForm.title.trim() || !articleForm.slug.trim() || !articleForm.content.trim()) {
      setError('عنوان، اسلاگ و محتوای مقاله الزامی هستند.')
      return
    }

    if (!articleForm.authorId || !articleForm.categoryId) {
      setError('انتخاب نویسنده و دسته‌بندی برای مقاله الزامی است.')
      return
    }

    setSubmitting(true)
    setError(null)
    setSubmitMessage(null)

    const payload = {
      title: articleForm.title.trim(),
      slug: articleForm.slug.trim(),
      excerpt: toOptionalText(articleForm.excerpt),
      coverImage: toOptionalText(articleForm.coverImage),
      coverImageAlt: toOptionalText(articleForm.coverImageAlt),
      focusKeyword: toOptionalText(articleForm.focusKeyword),
      seoNotes: toOptionalText(articleForm.seoNotes),
      content: articleForm.content,
      status: nextStatus ?? articleForm.status,
      authorId: Number(articleForm.authorId),
      categoryId: Number(articleForm.categoryId),
      tagIds: articleForm.tagIds.map((item) => Number(item)),
      metaTitle: toOptionalText(articleForm.metaTitle),
      metaDescription: toOptionalText(articleForm.metaDescription),
      canonicalUrl: toOptionalText(articleForm.canonicalUrl),
      robotsIndex: articleForm.robotsIndex,
      robotsFollow: articleForm.robotsFollow,
      ogTitle: toOptionalText(articleForm.ogTitle),
      ogDescription: toOptionalText(articleForm.ogDescription),
      ogImage: toOptionalText(articleForm.ogImage),
    }

    try {
      const payloadResult =
        editorMode === 'edit' && currentArticleId
          ? await adminApi.updateArticle(session, currentArticleId, payload)
          : await adminApi.createArticle(session, payload)

      const articleRecord = toContentRecord(payloadResult)
      const nextArticleId = readText(articleRecord, ['id'], currentArticleId ?? '')

      setArticleDetail(articleRecord)
      setArticleForm(mapArticleToForm(articleRecord))
      setEditorMode('edit')
      setCurrentArticleId(nextArticleId || currentArticleId)
      setSubmitMessage(nextStatus === 'PUBLISHED' ? 'مقاله با وضعیت منتشرشده ذخیره شد.' : 'مقاله با موفقیت ذخیره شد.')
      setReferenceVersion((current) => current + 1)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'ذخیره مقاله ناموفق بود')
    } finally {
      setSubmitting(false)
    }
  }

  function openCarouselDialog() {
    setCarouselDialog(createEmptyCarouselDialog())
    setIsCarouselDialogOpen(true)
  }

  function openContentImageDialog() {
    setContentImageDialog(createEmptyContentImageDialog())
    setIsContentImageDialogOpen(true)
  }

  async function handleContentImageUpload(fileList: FileList | null) {
    const file = fileList?.[0]
    if (!file) return

    setContentImageDialog((current) => ({ ...current, uploading: true }))
    setError(null)

    try {
      const uploaded = await adminApi.uploadProductImage(session, file)
      setContentImageDialog((current) => ({ ...current, url: uploaded.url, uploading: false }))
    } catch (uploadError) {
      setContentImageDialog((current) => ({ ...current, uploading: false }))
      setError(uploadError instanceof Error ? uploadError.message : 'آپلود تصویر ناموفق بود')
    }
  }

  function handleContentImageInsert() {
    if (!contentImageDialog.url.trim()) {
      setError('تصویر را آپلود کن یا آدرس آن را وارد کن.')
      return
    }

    const altAttr = contentImageDialog.alt.trim() ? ` alt="${contentImageDialog.alt.trim()}"` : ''
    const html = `<p><img src="${contentImageDialog.url.trim()}"${altAttr}></p>`

    if (contentImageInsertRef.current) {
      contentImageInsertRef.current(html)
    } else {
      updateArticleForm('content', `${articleForm.content}\n${html}`)
    }

    setIsContentImageDialogOpen(false)
    setError(null)
    setSubmitMessage('تصویر به متن مقاله اضافه شد.')
  }

  function handleCarouselInsert() {
    if (!carouselDialog.key.trim()) {
      setError('انتخاب منبع کاروسل الزامی است.')
      return
    }

    const token = buildCarouselToken(carouselDialog)
    if (carouselInsertRef.current) {
      carouselInsertRef.current(token)
    } else {
      updateArticleForm('content', `${articleForm.content}\n${token}`)
    }

    setIsCarouselDialogOpen(false)
    setError(null)
    setSubmitMessage('بلوک کاروسل محصول به متن مقاله اضافه شد.')
  }

  const carouselOptions = useMemo(() => {
    if (carouselDialog.source === 'category') {
      return productCategories.map((item) => ({
        value: readText(item, ['id'], ''),
        label: readText(item, ['name'], '—'),
      }))
    }

    if (carouselDialog.source === 'productType') {
      return productTypes.map((item) => ({
        value: readText(item, ['id'], ''),
        label: readText(item, ['name'], '—'),
      }))
    }

    return productElements.map((item) => ({
      value: readText(item, ['id'], ''),
      label: readText(item, ['name'], '—'),
    }))
  }, [carouselDialog.source, productCategories, productTypes, productElements])

  async function handleFaqSubmit() {
    if (!currentArticleId) return
    if (!faqForm.question.trim() || !faqForm.answer.trim()) {
      setError('سوال و پاسخ الزامی هستند.')
      return
    }

    setFaqSubmitting(true)
    setError(null)

    const body = {
      question: faqForm.question.trim(),
      answer: faqForm.answer.trim(),
      sortOrder: Number(faqForm.sortOrder) || 0,
      isActive: faqForm.isActive,
    }

    try {
      if (editingFaqId) {
        await adminApi.updateArticleFaq(session, currentArticleId, editingFaqId, body)
      } else {
        await adminApi.createArticleFaq(session, currentArticleId, body)
      }
      const updatedFaqs = await adminApi.getArticleFaqs(session, currentArticleId)
      setArticleFaqs(toArray(updatedFaqs))
      setFaqForm(createEmptyArticleFaqForm())
      setEditingFaqId(null)
      setSubmitMessage(editingFaqId ? 'سوال متداول به‌روزرسانی شد.' : 'سوال متداول جدید اضافه شد.')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'ذخیره سوال متداول ناموفق بود')
    } finally {
      setFaqSubmitting(false)
    }
  }

  async function handleFaqDelete(faqId: string) {
    if (!currentArticleId) return

    setFaqSubmitting(true)
    setError(null)

    try {
      await adminApi.deleteArticleFaq(session, currentArticleId, faqId)
      const updatedFaqs = await adminApi.getArticleFaqs(session, currentArticleId)
      setArticleFaqs(toArray(updatedFaqs))
      if (editingFaqId === faqId) {
        setFaqForm(createEmptyArticleFaqForm())
        setEditingFaqId(null)
      }
      setSubmitMessage('سوال متداول حذف شد.')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'حذف سوال متداول ناموفق بود')
    } finally {
      setFaqSubmitting(false)
    }
  }

  function handleFaqEdit(faq: ArticleFaqRecord) {
    setEditingFaqId(readText(faq, ['id'], ''))
    setFaqForm({
      question: readText(faq, ['question'], ''),
      answer: readText(faq, ['answer'], ''),
      sortOrder: readText(faq, ['sortOrder'], '0'),
      isActive: faq.isActive !== false,
    })
  }

  function handleFaqCancelEdit() {
    setEditingFaqId(null)
    setFaqForm(createEmptyArticleFaqForm())
  }

  async function handleCategorySubmit() {
    if (!categoryForm.title.trim() || !categoryForm.slug.trim()) {
      setError('عنوان و اسلاگ دسته‌بندی الزامی هستند.')
      return
    }

    setSubmitting(true)
    setError(null)
    setSubmitMessage(null)

    const payload = {
      title: categoryForm.title.trim(),
      slug: categoryForm.slug.trim(),
      description: toOptionalText(categoryForm.description),
      introText: toOptionalText(categoryForm.introText),
      parentId: categoryForm.parentId === '' ? undefined : Number(categoryForm.parentId),
      coverImage: toOptionalText(categoryForm.coverImage),
      metaTitle: toOptionalText(categoryForm.metaTitle),
      metaDescription: toOptionalText(categoryForm.metaDescription),
      canonicalUrl: toOptionalText(categoryForm.canonicalUrl),
      robotsIndex: categoryForm.robotsIndex,
      robotsFollow: categoryForm.robotsFollow,
      ogTitle: toOptionalText(categoryForm.ogTitle),
      ogDescription: toOptionalText(categoryForm.ogDescription),
      ogImage: toOptionalText(categoryForm.ogImage),
    }

    try {
      const payloadResult =
        selectedCategoryId === 'new'
          ? await adminApi.createArticleCategory(session, payload)
          : await adminApi.updateArticleCategory(session, selectedCategoryId, payload)

      const categoryRecord = toContentRecord(payloadResult)
      const nextCategoryId = readText(categoryRecord, ['id'], '')
      setSelectedCategoryId(nextCategoryId || 'new')
      setSubmitMessage(selectedCategoryId === 'new' ? 'دسته‌بندی جدید ثبت شد.' : 'دسته‌بندی با موفقیت به روز شد.')
      setReferenceVersion((current) => current + 1)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'ذخیره دسته‌بندی ناموفق بود')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleTagSubmit() {
    if (!tagForm.title.trim() || !tagForm.slug.trim()) {
      setError('عنوان و اسلاگ تگ الزامی هستند.')
      return
    }

    setSubmitting(true)
    setError(null)
    setSubmitMessage(null)

    const payload = {
      title: tagForm.title.trim(),
      slug: tagForm.slug.trim(),
      description: toOptionalText(tagForm.description),
      introText: toOptionalText(tagForm.introText),
      metaTitle: toOptionalText(tagForm.metaTitle),
      metaDescription: toOptionalText(tagForm.metaDescription),
      canonicalUrl: toOptionalText(tagForm.canonicalUrl),
      robotsIndex: tagForm.robotsIndex,
      robotsFollow: tagForm.robotsFollow,
      ogTitle: toOptionalText(tagForm.ogTitle),
      ogDescription: toOptionalText(tagForm.ogDescription),
      ogImage: toOptionalText(tagForm.ogImage),
    }

    try {
      const payloadResult =
        selectedTagId === 'new'
          ? await adminApi.createArticleTag(session, payload)
          : await adminApi.updateArticleTag(session, selectedTagId, payload)

      const tagRecord = toContentRecord(payloadResult)
      const nextTagId = readText(tagRecord, ['id'], '')
      setSelectedTagId(nextTagId || 'new')
      setSubmitMessage(selectedTagId === 'new' ? 'تگ جدید ثبت شد.' : 'تگ با موفقیت به روز شد.')
      setReferenceVersion((current) => current + 1)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'ذخیره تگ ناموفق بود')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleAuthorSubmit() {
    if (!authorForm.name.trim() || !authorForm.slug.trim()) {
      setError('نام و اسلاگ نویسنده الزامی هستند.')
      return
    }

    setSubmitting(true)
    setError(null)
    setSubmitMessage(null)

    const payload = {
      name: authorForm.name.trim(),
      slug: authorForm.slug.trim(),
      bio: toOptionalText(authorForm.bio),
      seoBio: toOptionalText(authorForm.seoBio),
      avatarImage: toOptionalText(authorForm.avatarImage),
      isActive: authorForm.isActive,
      userId: toOptionalNumber(authorForm.userId),
    }

    try {
      const payloadResult =
        selectedAuthorId === 'new'
          ? await adminApi.createAuthor(session, payload)
          : await adminApi.updateAuthor(session, selectedAuthorId, payload)

      const authorRecord = toContentRecord(payloadResult)
      const nextAuthorId = readText(authorRecord, ['id'], '')
      setSelectedAuthorId(nextAuthorId || 'new')
      setSubmitMessage(selectedAuthorId === 'new' ? 'نویسنده جدید ثبت شد.' : 'نویسنده با موفقیت به روز شد.')
      setReferenceVersion((current) => current + 1)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'ذخیره نویسنده ناموفق بود')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fm-stack">
      <LoadableState error={error} loading={loading}>
        <input
          ref={imageInputRef}
          accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
          className="admin-products-file-input"
          onChange={(event) => void handleImageChoose(event.target.files)}
          type="file"
        />
        <SectionCard
          eyebrow="میزکار نگارش"
          title={editorMode === 'edit' ? `مقاله #${currentArticleId ?? '—'}` : 'مقاله جدید'}
          actions={
            <div className="content-workspace-topbar-actions">
              <Pill tone={editorMode === 'edit' ? 'success' : 'warning'}>
                {editorMode === 'edit' ? 'در حال ویرایش' : 'مقاله جدید'}
              </Pill>
              <button className="content-secondary-action" onClick={onBack} type="button">
                بازگشت به کارتابل
              </button>
              <button className="content-secondary-action" disabled={submitting} onClick={() => handleArticleSubmit('DRAFT')} type="button">
                {submitting && articleForm.status === 'DRAFT' ? 'در حال ذخیره...' : 'ذخیره پیش‌نویس'}
              </button>
              <button className="content-primary-action" disabled={submitting} onClick={() => handleArticleSubmit('PUBLISHED')} type="button">
                {submitting ? 'در حال ذخیره...' : editorMode === 'edit' ? 'به‌روزرسانی و انتشار' : 'ذخیره و انتشار'}
              </button>
            </div>
          }
        >
          <div className="content-workspace-stack">
            <div className="content-workspace-meta-grid">
              {workspaceMeta.map((item) => (
                <article className="content-workspace-meta-item" key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </article>
              ))}
            </div>

            <div className="content-workspace-form-grid">
              <SectionCard
                eyebrow="هسته مقاله"
                title="هویت مقاله"
              >
                <div className="content-editor-grid">
                  <label className="fm-field content-editor-field--wide">
                    <span>عنوان مقاله</span>
                    <input
                      onChange={(event) => updateArticleForm('title', event.target.value)}
                      placeholder="مثلا راهنمای نگهداری گل رز در آپارتمان"
                      value={articleForm.title}
                    />
                  </label>

                  <label className="fm-field">
                    <span>اسلاگ</span>
                    <div className="content-inline-input">
                      <input
                        onChange={(event) => updateArticleForm('slug', event.target.value)}
                        placeholder="rose-care-guide"
                        value={articleForm.slug}
                      />
                      <button onClick={() => updateArticleForm('slug', normalizeSlug(articleForm.title || articleForm.slug))} type="button">
                        ساخت خودکار
                      </button>
                    </div>
                  </label>

                  <label className="fm-field">
                    <span>وضعیت</span>
                    <select onChange={(event) => updateArticleForm('status', event.target.value === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT')} value={articleForm.status}>
                      <option value="DRAFT">پیش‌نویس</option>
                      <option value="PUBLISHED">منتشرشده</option>
                    </select>
                  </label>

                  <label className="fm-field">
                    <span>نویسنده</span>
                    <select onChange={(event) => updateArticleForm('authorId', event.target.value)} value={articleForm.authorId}>
                      <option value="">انتخاب نویسنده</option>
                      {authors.map((item) => {
                        const id = readText(item, ['id'], '')
                        return (
                          <option key={id} value={id}>
                            {readText(item, ['name'], '—')}
                          </option>
                        )
                      })}
                    </select>
                  </label>

                  <label className="fm-field">
                    <span>دسته‌بندی</span>
                    <select onChange={(event) => updateArticleForm('categoryId', event.target.value)} value={articleForm.categoryId}>
                      <option value="">انتخاب دسته‌بندی</option>
                      {categories.map((item) => {
                        const id = readText(item, ['id'], '')
                        const parent = toContentRecord(item.parent)
                        const parentLabel = readText(parent, ['title'], '')
                        return (
                          <option key={id} value={id}>
                            {parentLabel ? `${parentLabel} / ` : ''}
                            {readText(item, ['title'], '—')}
                          </option>
                        )
                      })}
                    </select>
                  </label>

                  <label className="fm-field content-editor-field--wide">
                    <span>تصویر کاور</span>
                    <input
                      onChange={(event) => updateArticleForm('coverImage', event.target.value)}
                      placeholder="https://..."
                      value={articleForm.coverImage}
                    />
                  </label>
                  <label className="fm-field content-editor-field--wide">
                    <span>متن جایگزین تصویر کاور (Alt)</span>
                    <input
                      onChange={(event) => updateArticleForm('coverImageAlt', event.target.value)}
                      placeholder="مثلاً: دسته گل رز قرمز روی میز چوبی"
                      value={articleForm.coverImageAlt}
                    />
                  </label>
                  <div className="admin-products-upload-card content-editor-field--wide">
                    <div className="admin-products-upload-actions">
                      <button className="content-secondary-action" disabled={uploadingImageTarget === 'article:coverImage'} onClick={() => openImagePicker('article:coverImage')} type="button">
                        {uploadingImageTarget === 'article:coverImage' ? 'در حال آپلود...' : 'آپلود تصویر کاور'}
                      </button>
                    </div>
                    {getImagePreview(articleForm.coverImage) ? (
                      <div className="admin-products-image-preview">
                        <img alt="پیش‌نمایش کاور مقاله" src={articleForm.coverImage} />
                      </div>
                    ) : null}
                  </div>

                  <label className="fm-field content-editor-field--wide">
                    <span>خلاصه کوتاه</span>
                    <textarea
                      onChange={(event) => updateArticleForm('excerpt', event.target.value)}
                      placeholder="خلاصه‌ای کوتاه برای نمایش مقاله و توضیح جستجو"
                      rows={4}
                      value={articleForm.excerpt}
                    />
                  </label>
                </div>
              </SectionCard>

              <SectionCard
                eyebrow="بدنه محتوا"
                title="متن مقاله"
              >
                <FormatTextarea
                  id="article-content"
                  onChange={(value) => updateArticleForm('content', value)}
                  placeholder="محتوای کامل مقاله را اینجا بنویس..."
                  toolbarActions={(editorApi) => {
                    carouselInsertRef.current = editorApi.insertContentAtCursor
                    contentImageInsertRef.current = editorApi.insertContentAtCursor
                    return (
                      <>
                        <button className="fm-rich-editor-chip" onClick={openContentImageDialog} type="button">
                          آپلود تصویر
                        </button>
                        <button className="fm-rich-editor-chip" onClick={openCarouselDialog} type="button">
                          کاروسل محصول
                        </button>
                      </>
                    )
                  }}
                  value={articleForm.content}
                />
              </SectionCard>

              <SectionCard
                eyebrow="سوالات متداول"
                title="FAQ مقاله"
                actions={
                  <div className="content-accordion-actions">
                    <button
                      aria-expanded={openSections.faq}
                      className={`content-accordion-trigger${openSections.faq ? ' is-open' : ''}`}
                      onClick={() => toggleSection('faq')}
                      type="button"
                    >
                      {openSections.faq ? 'بستن' : 'باز کردن'}
                    </button>
                  </div>
                }
              >
                {openSections.faq ? (
                  <div className="category-faq-section">
                    {!currentArticleId ? (
                      <p className="content-collapsed-note">ابتدا مقاله را ذخیره کنید تا بتوانید سوالات متداول اضافه کنید.</p>
                    ) : (
                      <>
                        <div className="category-faq-form content-editor-grid">
                          <label className="content-select-field page-builder-field--wide">
                            <span>سوال</span>
                            <input
                              className="fm-input"
                              onChange={(event) => setFaqForm((current) => ({ ...current, question: event.target.value }))}
                              placeholder="مثلاً: چطور عمر گل شاخه بریده را بیشتر کنم؟"
                              value={faqForm.question}
                            />
                          </label>
                          <label className="content-select-field page-builder-field--wide">
                            <span>پاسخ</span>
                            <textarea
                              className="fm-input"
                              onChange={(event) => setFaqForm((current) => ({ ...current, answer: event.target.value }))}
                              placeholder="پاسخ سوال را اینجا بنویسید..."
                              rows={3}
                              value={faqForm.answer}
                            />
                          </label>
                          <label className="content-select-field">
                            <span>ترتیب نمایش</span>
                            <input
                              className="fm-input"
                              inputMode="numeric"
                              onChange={(event) => setFaqForm((current) => ({ ...current, sortOrder: event.target.value }))}
                              value={faqForm.sortOrder}
                            />
                          </label>
                          <label className="fm-field page-builder-checkbox">
                            <span>فعال</span>
                            <input checked={faqForm.isActive} onChange={(event) => setFaqForm((current) => ({ ...current, isActive: event.target.checked }))} type="checkbox" />
                          </label>
                          <div className="products-header-actions">
                            <button className="content-primary-action" disabled={faqSubmitting} onClick={() => void handleFaqSubmit()} type="button">
                              {faqSubmitting ? 'در حال ذخیره...' : editingFaqId ? 'به‌روزرسانی' : 'افزودن سوال'}
                            </button>
                            {editingFaqId ? (
                              <button className="content-secondary-action" disabled={faqSubmitting} onClick={handleFaqCancelEdit} type="button">
                                لغو
                              </button>
                            ) : null}
                          </div>
                        </div>

                        <div className="category-faq-list">
                          {articleFaqs.length ? (
                            articleFaqs.map((faq) => {
                              const faqId = readText(faq, ['id'], '')
                              return (
                                <article className="category-faq-item" key={faqId}>
                                  <div className="category-faq-item__content">
                                    <strong>{readText(faq, ['question'], 'بدون سوال')}</strong>
                                    <p>{readText(faq, ['answer'], 'بدون پاسخ')}</p>
                                    <span className="category-faq-item__meta">
                                      ترتیب: {readText(faq, ['sortOrder'], '0')} · {faq.isActive !== false ? 'فعال' : 'غیرفعال'}
                                    </span>
                                  </div>
                                  <div className="products-header-actions">
                                    <button className="content-secondary-action" disabled={faqSubmitting} onClick={() => handleFaqEdit(faq)} type="button">
                                      ویرایش
                                    </button>
                                    <button className="content-secondary-action" disabled={faqSubmitting} onClick={() => void handleFaqDelete(faqId)} type="button">
                                      حذف
                                    </button>
                                  </div>
                                </article>
                              )
                            })
                          ) : (
                            <p className="content-collapsed-note">هنوز سوالی تعریف نشده است.</p>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <p className="content-collapsed-note">بخش سوالات متداول بسته است.</p>
                )}
              </SectionCard>

              <SectionCard
                eyebrow="تاکسونومی"
                title="برچسب‌ها"
                actions={
                  <div className="content-accordion-actions">
                    <button
                      aria-expanded={openSections.taxonomy}
                      className={`content-accordion-trigger${openSections.taxonomy ? ' is-open' : ''}`}
                      onClick={() => toggleSection('taxonomy')}
                      type="button"
                    >
                      {openSections.taxonomy ? 'بستن' : 'باز کردن'}
                    </button>
                  </div>
                }
              >
                {openSections.taxonomy ? (
                  <div className="content-tag-grid">
                    {tags.length ? (
                      tags.map((item) => {
                        const id = readText(item, ['id'], '')
                        const checked = articleForm.tagIds.includes(id)
                        return (
                          <label className={`content-tag-toggle${checked ? ' is-active' : ''}`} key={id}>
                            <input
                              checked={checked}
                              onChange={() => toggleTag(id)}
                              type="checkbox"
                            />
                            <span>{readText(item, ['title'], '—')}</span>
                            <small>{formatPersianNumber(countRelatedArticles(item))} مقاله</small>
                          </label>
                        )
                      })
                    ) : (
                      <div className="fm-message">هنوز تگی ثبت نشده است.</div>
                    )}
                  </div>
                ) : (
                  <div className="content-collapsed-note">بخش برچسب‌ها بسته است.</div>
                )}
              </SectionCard>

              <SectionCard
                eyebrow="کنترل سئو"
                title="سئو و دیده‌شدن"
                actions={
                  <div className="content-accordion-actions">
                    <button
                      aria-expanded={openSections.seo}
                      className={`content-accordion-trigger${openSections.seo ? ' is-open' : ''}`}
                      onClick={() => toggleSection('seo')}
                      type="button"
                    >
                      {openSections.seo ? 'بستن' : 'باز کردن'}
                    </button>
                  </div>
                }
              >
                {openSections.seo ? (
                <div className="content-editor-grid">
                  <label className="fm-field">
                    <span>کلیدواژه کانونی</span>
                    <input onChange={(event) => updateArticleForm('focusKeyword', event.target.value)} value={articleForm.focusKeyword} />
                  </label>

                  <label className="fm-field">
                    <span>نشانی یکتا</span>
                    <input onChange={(event) => updateArticleForm('canonicalUrl', event.target.value)} placeholder="https://..." value={articleForm.canonicalUrl} />
                  </label>

                  <label className="fm-field content-editor-field--wide">
                    <span>عنوان متا</span>
                    <input onChange={(event) => updateArticleForm('metaTitle', event.target.value)} value={articleForm.metaTitle} />
                  </label>

                  <label className="fm-field content-editor-field--wide">
                    <span>توضیح متا</span>
                    <textarea onChange={(event) => updateArticleForm('metaDescription', event.target.value)} rows={4} value={articleForm.metaDescription} />
                  </label>

                  <label className="fm-field content-editor-field--wide">
                    <span>عنوان پیش‌نمایش شبکه‌های اجتماعی</span>
                    <input onChange={(event) => updateArticleForm('ogTitle', event.target.value)} value={articleForm.ogTitle} />
                  </label>

                  <label className="fm-field content-editor-field--wide">
                    <span>توضیح پیش‌نمایش شبکه‌های اجتماعی</span>
                    <textarea onChange={(event) => updateArticleForm('ogDescription', event.target.value)} rows={4} value={articleForm.ogDescription} />
                  </label>

                  <label className="fm-field content-editor-field--wide">
                    <span>تصویر پیش‌نمایش</span>
                    <input onChange={(event) => updateArticleForm('ogImage', event.target.value)} placeholder="https://..." value={articleForm.ogImage} />
                  </label>
                  <div className="admin-products-upload-card content-editor-field--wide">
                    <div className="admin-products-upload-actions">
                      <button className="content-secondary-action" disabled={uploadingImageTarget === 'article:ogImage'} onClick={() => openImagePicker('article:ogImage')} type="button">
                        {uploadingImageTarget === 'article:ogImage' ? 'در حال آپلود...' : 'آپلود تصویر پیش‌نمایش'}
                      </button>
                    </div>
                    {getImagePreview(articleForm.ogImage) ? (
                      <div className="admin-products-image-preview">
                        <img alt="پیش‌نمایش تصویر اشتراک‌گذاری مقاله" src={articleForm.ogImage} />
                      </div>
                    ) : null}
                  </div>

                  <label className="fm-field content-editor-field--wide">
                    <span>یادداشت سئو</span>
                    <textarea onChange={(event) => updateArticleForm('seoNotes', event.target.value)} rows={5} value={articleForm.seoNotes} />
                  </label>

                  <div className="content-toggle-grid content-editor-field--wide">
                    <label className="content-boolean-toggle">
                      <input checked={articleForm.robotsIndex} onChange={(event) => updateArticleForm('robotsIndex', event.target.checked)} type="checkbox" />
                      <span>صفحه اجازه دیده‌شدن در جستجو داشته باشد</span>
                    </label>
                    <label className="content-boolean-toggle">
                      <input checked={articleForm.robotsFollow} onChange={(event) => updateArticleForm('robotsFollow', event.target.checked)} type="checkbox" />
                      <span>پیوندهای صفحه قابل دنبال‌کردن باشند</span>
                    </label>
                  </div>
                </div>
                ) : (
                  <div className="content-collapsed-note">بخش سئو بسته است.</div>
                )}
              </SectionCard>

              <SectionCard
                eyebrow="پیش‌نمایش سئو"
                title="پیش‌نمایش در نتایج جستجو"
                actions={
                  <div className="content-accordion-actions">
                    <button
                      aria-expanded={openSections.preview}
                      className={`content-accordion-trigger${openSections.preview ? ' is-open' : ''}`}
                      onClick={() => toggleSection('preview')}
                      type="button"
                    >
                      {openSections.preview ? 'بستن' : 'باز کردن'}
                    </button>
                  </div>
                }
              >
                {openSections.preview ? (
                  <>
                    <div className="content-snippet-card">
                      <small>{`/blog/${searchPreview.slug}`}</small>
                      <strong>{searchPreview.title}</strong>
                      <p>{searchPreview.description}</p>
                    </div>

                    <div className="content-workspace-checklist-grid">
                      <article className="content-workspace-check-item">
                        <span>خلاصه کوتاه</span>
                        <strong>
                          {articleForm.excerpt.trim()
                            ? `${formatPersianNumber(articleForm.excerpt.trim().length)} کاراکتر`
                            : 'نیازمند تکمیل'}
                        </strong>
                      </article>
                      <article className="content-workspace-check-item">
                        <span>وضعیت دیده‌شدن</span>
                        <strong>{articleForm.robotsIndex ? 'قابل دیده‌شدن' : 'پنهان از جستجو'} / {articleForm.robotsFollow ? 'پیوندها قابل دنبال‌کردن' : 'پیوندها غیرقابل دنبال‌کردن'}</strong>
                      </article>
                      <article className="content-workspace-check-item">
                        <span>تصویر پیش‌نمایش</span>
                        <strong>{articleForm.ogImage.trim() ? 'ثبت شده' : 'هنوز ثبت نشده'}</strong>
                      </article>
                    </div>
                  </>
                ) : (
                  <div className="content-collapsed-note">پیش‌نمایش بسته است.</div>
                )}
              </SectionCard>
            </div>

            <div className="content-helper-sections">
              <SectionCard
                eyebrow="سیگنال تحریریه"
                title="سیگنال‌ها"
                actions={
                  <button
                    aria-expanded={openSections.signals}
                    className={`content-accordion-trigger${openSections.signals ? ' is-open' : ''}`}
                    onClick={() => toggleSection('signals')}
                    type="button"
                  >
                    {openSections.signals ? 'بستن' : 'باز کردن'}
                  </button>
                }
              >
                {openSections.signals ? (
                  <>
                    <div className="content-workspace-signal-grid">
                      {editorSignals.map((item) => (
                        <article className="content-workspace-signal-item" key={item.label}>
                          <span>{item.label}</span>
                          <strong>{item.value}</strong>
                        </article>
                      ))}
                    </div>
                    <div className="content-workspace-checklist-grid">
                      {seoChecklist.map((item) => (
                        <article className="content-workspace-check-item" key={item.label}>
                          <span>{item.label}</span>
                          <strong>{item.value}</strong>
                        </article>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="content-collapsed-note">سیگنال‌ها بسته هستند.</div>
                )}
              </SectionCard>

              <SectionCard
                eyebrow="مدیریت تاکسونومی"
                title="دسته و تگ"
                actions={
                  <button
                    aria-expanded={openSections.manager}
                    className={`content-accordion-trigger${openSections.manager ? ' is-open' : ''}`}
                    onClick={() => toggleSection('manager')}
                    type="button"
                  >
                    {openSections.manager ? 'بستن' : 'باز کردن'}
                  </button>
                }
              >
                {openSections.manager ? (
                  <div className="content-manager-grid">
                  <div className="content-manager-card">
                    <div className="content-manager-head">
                      <div>
                        <strong>دسته‌بندی ها</strong>
                      </div>
                      <button
                        aria-expanded={openSections.categoryManager}
                        className={`content-accordion-trigger content-accordion-trigger--sub${openSections.categoryManager ? ' is-open' : ''}`}
                        onClick={() => toggleSection('categoryManager')}
                        type="button"
                      >
                        {openSections.categoryManager ? 'بستن' : 'باز کردن'}
                      </button>
                    </div>
                    {openSections.categoryManager ? (
                    <>
                    <div className="content-manager-head-actions content-manager-head-actions--stacked">
                      <button onClick={() => setSelectedCategoryId('new')} type="button">دسته جدید</button>
                      <label className="fm-field content-select-field">
                        <span>انتخاب دسته</span>
                        <select onChange={(event) => setSelectedCategoryId(event.target.value)} value={selectedCategoryId}>
                          <option value="new">ایجاد دسته جدید</option>
                          {categories.map((item) => {
                            const id = readText(item, ['id'], '')
                            return (
                              <option key={id} value={id}>
                                {readText(item, ['title'], '—')}
                              </option>
                            )
                          })}
                        </select>
                      </label>
                    </div>
                    <div className="content-editor-grid">
                      <label className="fm-field">
                        <span>عنوان</span>
                        <input onChange={(event) => updateCategoryForm('title', event.target.value)} value={categoryForm.title} />
                      </label>
                      <label className="fm-field">
                        <span>اسلاگ</span>
                        <div className="content-inline-input">
                          <input onChange={(event) => updateCategoryForm('slug', event.target.value)} value={categoryForm.slug} />
                          <button onClick={() => updateCategoryForm('slug', normalizeSlug(categoryForm.title || categoryForm.slug))} type="button">ساخت</button>
                        </div>
                      </label>
                      <label className="fm-field">
                        <span>دسته والد</span>
                        <select onChange={(event) => updateCategoryForm('parentId', event.target.value)} value={categoryForm.parentId}>
                          <option value="">بدون والد</option>
                          {categories
                            .filter((item) => readText(item, ['id'], '') !== selectedCategoryId)
                            .map((item) => {
                              const id = readText(item, ['id'], '')
                              return (
                                <option key={id} value={id}>
                                  {readText(item, ['title'], '—')}
                                </option>
                              )
                            })}
                        </select>
                      </label>
                      <label className="fm-field">
                        <span>دیده‌شدن</span>
                        <div className="content-toggle-grid">
                          <label className="content-boolean-toggle">
                            <input checked={categoryForm.robotsIndex} onChange={(event) => updateCategoryForm('robotsIndex', event.target.checked)} type="checkbox" />
                            <span>در جستجو دیده شود</span>
                          </label>
                          <label className="content-boolean-toggle">
                            <input checked={categoryForm.robotsFollow} onChange={(event) => updateCategoryForm('robotsFollow', event.target.checked)} type="checkbox" />
                            <span>پیوندها دنبال شوند</span>
                          </label>
                        </div>
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>توضیح</span>
                        <textarea onChange={(event) => updateCategoryForm('description', event.target.value)} rows={3} value={categoryForm.description} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>متن معرفی</span>
                        <textarea onChange={(event) => updateCategoryForm('introText', event.target.value)} rows={4} value={categoryForm.introText} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>تصویر کاور</span>
                        <input
                          onChange={(event) => updateCategoryForm('coverImage', event.target.value)}
                          placeholder="https://..."
                          value={categoryForm.coverImage}
                        />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>عنوان متا</span>
                        <input onChange={(event) => updateCategoryForm('metaTitle', event.target.value)} value={categoryForm.metaTitle} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>توضیح متا</span>
                        <textarea onChange={(event) => updateCategoryForm('metaDescription', event.target.value)} rows={3} value={categoryForm.metaDescription} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>نشانی یکتا</span>
                        <input
                          onChange={(event) => updateCategoryForm('canonicalUrl', event.target.value)}
                          placeholder="https://..."
                          value={categoryForm.canonicalUrl}
                        />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>عنوان پیش‌نمایش شبکه‌های اجتماعی</span>
                        <input onChange={(event) => updateCategoryForm('ogTitle', event.target.value)} value={categoryForm.ogTitle} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>توضیح پیش‌نمایش شبکه‌های اجتماعی</span>
                        <textarea onChange={(event) => updateCategoryForm('ogDescription', event.target.value)} rows={3} value={categoryForm.ogDescription} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>تصویر پیش‌نمایش</span>
                        <input
                          onChange={(event) => updateCategoryForm('ogImage', event.target.value)}
                          placeholder="https://..."
                          value={categoryForm.ogImage}
                        />
                      </label>
                    </div>
                    <div className="content-mini-checklist">
                      {categoryChecklist.map((item) => (
                        <article className="content-mini-checklist-item" key={item.label}>
                          <span>{item.label}</span>
                          <strong>{item.value}</strong>
                        </article>
                      ))}
                    </div>
                    <div className="content-manager-footer">
                      <button className="content-primary-action" disabled={submitting} onClick={handleCategorySubmit} type="button">
                        {selectedCategoryId === 'new' ? 'ثبت دسته‌بندی' : 'به‌روزرسانی دسته‌بندی'}
                      </button>
                      {selectedCategoryRecord ? (
                        <small>
                          {formatPersianNumber(countRelatedArticles(selectedCategoryRecord))} مقاله / والد: {readText(toContentRecord(selectedCategoryRecord.parent), ['title'], 'ندارد')}
                        </small>
                      ) : null}
                    </div>
                    </>
                    ) : (
                      <div className="content-collapsed-note">مدیریت دسته بسته است.</div>
                    )}
                  </div>

                  <div className="content-manager-card">
                    <div className="content-manager-head">
                      <div>
                        <strong>برچسب‌ها</strong>
                      </div>
                      <button
                        aria-expanded={openSections.tagManager}
                        className={`content-accordion-trigger content-accordion-trigger--sub${openSections.tagManager ? ' is-open' : ''}`}
                        onClick={() => toggleSection('tagManager')}
                        type="button"
                      >
                        {openSections.tagManager ? 'بستن' : 'باز کردن'}
                      </button>
                    </div>
                    {openSections.tagManager ? (
                    <>
                    <div className="content-manager-head-actions content-manager-head-actions--stacked">
                      <button onClick={() => setSelectedTagId('new')} type="button">تگ جدید</button>
                      <label className="fm-field content-select-field">
                        <span>انتخاب تگ</span>
                        <select onChange={(event) => setSelectedTagId(event.target.value)} value={selectedTagId}>
                          <option value="new">ایجاد تگ جدید</option>
                          {tags.map((item) => {
                            const id = readText(item, ['id'], '')
                            return (
                              <option key={id} value={id}>
                                {readText(item, ['title'], '—')}
                              </option>
                            )
                          })}
                        </select>
                      </label>
                    </div>
                    <div className="content-editor-grid">
                      <label className="fm-field">
                        <span>عنوان</span>
                        <input onChange={(event) => updateTagForm('title', event.target.value)} value={tagForm.title} />
                      </label>
                      <label className="fm-field">
                        <span>اسلاگ</span>
                        <div className="content-inline-input">
                          <input onChange={(event) => updateTagForm('slug', event.target.value)} value={tagForm.slug} />
                          <button onClick={() => updateTagForm('slug', normalizeSlug(tagForm.title || tagForm.slug))} type="button">ساخت</button>
                        </div>
                      </label>
                      <label className="fm-field">
                        <span>دیده‌شدن</span>
                        <div className="content-toggle-grid">
                          <label className="content-boolean-toggle">
                            <input checked={tagForm.robotsIndex} onChange={(event) => updateTagForm('robotsIndex', event.target.checked)} type="checkbox" />
                            <span>در جستجو دیده شود</span>
                          </label>
                          <label className="content-boolean-toggle">
                            <input checked={tagForm.robotsFollow} onChange={(event) => updateTagForm('robotsFollow', event.target.checked)} type="checkbox" />
                            <span>پیوندها دنبال شوند</span>
                          </label>
                        </div>
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>توضیح</span>
                        <textarea onChange={(event) => updateTagForm('description', event.target.value)} rows={3} value={tagForm.description} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>متن معرفی</span>
                        <textarea onChange={(event) => updateTagForm('introText', event.target.value)} rows={4} value={tagForm.introText} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>عنوان متا</span>
                        <input onChange={(event) => updateTagForm('metaTitle', event.target.value)} value={tagForm.metaTitle} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>توضیح متا</span>
                        <textarea onChange={(event) => updateTagForm('metaDescription', event.target.value)} rows={3} value={tagForm.metaDescription} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>نشانی یکتا</span>
                        <input
                          onChange={(event) => updateTagForm('canonicalUrl', event.target.value)}
                          placeholder="https://..."
                          value={tagForm.canonicalUrl}
                        />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>عنوان پیش‌نمایش شبکه‌های اجتماعی</span>
                        <input onChange={(event) => updateTagForm('ogTitle', event.target.value)} value={tagForm.ogTitle} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>توضیح پیش‌نمایش شبکه‌های اجتماعی</span>
                        <textarea onChange={(event) => updateTagForm('ogDescription', event.target.value)} rows={3} value={tagForm.ogDescription} />
                      </label>
                      <label className="fm-field content-editor-field--wide">
                        <span>تصویر پیش‌نمایش</span>
                        <input
                          onChange={(event) => updateTagForm('ogImage', event.target.value)}
                          placeholder="https://..."
                          value={tagForm.ogImage}
                        />
                      </label>
                    </div>
                    <div className="content-mini-checklist">
                      {tagChecklist.map((item) => (
                        <article className="content-mini-checklist-item" key={item.label}>
                          <span>{item.label}</span>
                          <strong>{item.value}</strong>
                        </article>
                      ))}
                    </div>
                    <div className="content-manager-footer">
                      <button className="content-primary-action" disabled={submitting} onClick={handleTagSubmit} type="button">
                        {selectedTagId === 'new' ? 'ثبت تگ' : 'به‌روزرسانی تگ'}
                      </button>
                      {selectedTagRecord ? <small>{formatPersianNumber(countRelatedArticles(selectedTagRecord))} مقاله متصل</small> : null}
                    </div>
                    </>
                    ) : (
                      <div className="content-collapsed-note">مدیریت تگ بسته است.</div>
                    )}
                  </div>
                </div>
                ) : (
                  <div className="content-collapsed-note">مدیریت تاکسونومی بسته است.</div>
                )}
              </SectionCard>

              <SectionCard
                eyebrow="مدیریت نویسنده"
                title="نویسنده‌ها"
                actions={
                  <button
                    aria-expanded={openSections.author}
                    className={`content-accordion-trigger${openSections.author ? ' is-open' : ''}`}
                    onClick={() => toggleSection('author')}
                    type="button"
                  >
                    {openSections.author ? 'بستن' : 'باز کردن'}
                  </button>
                }
              >
                {openSections.author ? (
                  <div className="content-manager-card">
                  <div className="content-manager-head">
                    <strong>نویسنده</strong>
                  </div>
                    <div className="content-manager-head-actions content-manager-head-actions--stacked">
                      <button onClick={() => setSelectedAuthorId('new')} type="button">نویسنده جدید</button>
                      <label className="fm-field content-select-field">
                        <span>انتخاب نویسنده</span>
                        <select onChange={(event) => setSelectedAuthorId(event.target.value)} value={selectedAuthorId}>
                          <option value="new">ایجاد نویسنده جدید</option>
                          {authors.map((item) => {
                            const id = readText(item, ['id'], '')
                            return (
                              <option key={id} value={id}>
                                {readText(item, ['name'], '—')}
                              </option>
                            )
                          })}
                        </select>
                      </label>
                    </div>
                  <div className="content-editor-grid">
                    <label className="fm-field">
                      <span>نام</span>
                      <input onChange={(event) => updateAuthorForm('name', event.target.value)} value={authorForm.name} />
                    </label>
                    <label className="fm-field">
                      <span>اسلاگ</span>
                      <div className="content-inline-input">
                        <input onChange={(event) => updateAuthorForm('slug', event.target.value)} value={authorForm.slug} />
                        <button onClick={() => updateAuthorForm('slug', normalizeSlug(authorForm.name || authorForm.slug))} type="button">ساخت</button>
                      </div>
                    </label>
                    <label className="fm-field">
                      <span>شناسه کاربر</span>
                      <input onChange={(event) => updateAuthorForm('userId', event.target.value)} placeholder="اختیاری" value={authorForm.userId} />
                    </label>
                    <label className="content-boolean-toggle content-boolean-toggle--panel">
                      <input checked={authorForm.isActive} onChange={(event) => updateAuthorForm('isActive', event.target.checked)} type="checkbox" />
                      <span>نویسنده فعال باشد</span>
                    </label>
                    <label className="fm-field content-editor-field--wide">
                      <span>بیوگرافی</span>
                      <textarea onChange={(event) => updateAuthorForm('bio', event.target.value)} rows={4} value={authorForm.bio} />
                    </label>
                    <label className="fm-field content-editor-field--wide">
                      <span>معرفی سئویی</span>
                      <textarea onChange={(event) => updateAuthorForm('seoBio', event.target.value)} rows={4} value={authorForm.seoBio} />
                    </label>
                    <label className="fm-field content-editor-field--wide">
                      <span>آواتار</span>
                      <input onChange={(event) => updateAuthorForm('avatarImage', event.target.value)} placeholder="https://..." value={authorForm.avatarImage} />
                    </label>
                  </div>
                  <div className="content-mini-checklist">
                    {authorChecklist.map((item) => (
                      <article className="content-mini-checklist-item" key={item.label}>
                        <span>{item.label}</span>
                        <strong>{item.value}</strong>
                      </article>
                    ))}
                  </div>
                  <div className="content-manager-footer">
                    <button className="content-primary-action" disabled={submitting} onClick={handleAuthorSubmit} type="button">
                      {selectedAuthorId === 'new' ? 'ثبت نویسنده' : 'به‌روزرسانی نویسنده'}
                    </button>
                    {selectedAuthorRecord ? (
                      <small>
                        {formatPersianNumber(countRelatedArticles(selectedAuthorRecord))} مقاله / وضعیت: {authorForm.isActive ? 'فعال' : 'غیرفعال'}
                      </small>
                    ) : null}
                  </div>
                </div>
                ) : (
                  <div className="content-collapsed-note">مدیریت نویسنده بسته است.</div>
                )}
              </SectionCard>

              <SectionCard
                eyebrow="پایش محتوا"
                title="پایش محتوا"
                actions={
                  <button
                    aria-expanded={openSections.audits}
                    className={`content-accordion-trigger${openSections.audits ? ' is-open' : ''}`}
                    onClick={() => toggleSection('audits')}
                    type="button"
                  >
                    {openSections.audits ? 'بستن' : 'باز کردن'}
                  </button>
                }
              >
                {openSections.audits ? (
                  <>
                    <div className="content-audit-preview-grid">
                        {auditPreview.length ? (
                        auditPreview.map((item) => (
                          <article className="content-audit-preview-item" key={item.id}>
                            <span>{item.title}</span>
                            <strong>{item.count}</strong>
                            <small>{item.detail}</small>
                          </article>
                        ))
                      ) : (
                        <div className="fm-message">فعلا موردی برای پایش ثبت نشده است.</div>
                      )}
                    </div>
                    {articleDetail ? (
                      <div className="content-workspace-summary-note">
                        این بخش فقط وضعیت‌های کنترلی مقاله را نشان می‌دهد. مقاله فعلی با عنوان «{getArticleTitle(articleDetail)}» در وضعیت {getArticleStatusLabel(articleDetail)} است و در دسته «{getArticleCategory(articleDetail)}» قرار دارد.
                        {getArticleTags(articleDetail).length > 0 ? ` برچسب‌های متصل: ${getArticleTags(articleDetail).join(' / ')}` : ' هنوز تگی به آن متصل نشده است.'}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <div className="content-collapsed-note">پایش‌ها بسته هستند.</div>
                )}
              </SectionCard>
            </div>
          </div>
        </SectionCard>
      </LoadableState>

      <input
        accept="image/*"
        hidden
        onChange={(event) => {
          void handleContentImageUpload(event.target.files)
          event.target.value = ''
        }}
        ref={contentImageInputRef}
        type="file"
      />

      {isContentImageDialogOpen ? (
        <div className="carousel-dialog" role="dialog" aria-modal="true" aria-label="درج تصویر در متن مقاله">
          <button className="carousel-dialog__backdrop" onClick={() => setIsContentImageDialogOpen(false)} type="button" aria-label="بستن" />
          <div className="carousel-dialog__panel">
            <div className="carousel-dialog__header">
              <h3>درج تصویر در متن</h3>
              <button className="content-secondary-action" onClick={() => setIsContentImageDialogOpen(false)} type="button">
                بستن
              </button>
            </div>
            <div className="carousel-dialog__body">
              <div className="products-header-actions">
                <button
                  className="content-primary-action"
                  disabled={contentImageDialog.uploading}
                  onClick={() => contentImageInputRef.current?.click()}
                  type="button"
                >
                  {contentImageDialog.uploading ? 'در حال آپلود...' : 'آپلود تصویر از دستگاه'}
                </button>
              </div>

              <label className="fm-field">
                <span>آدرس تصویر (URL)</span>
                <input
                  onChange={(event) => setContentImageDialog((current) => ({ ...current, url: event.target.value }))}
                  placeholder="https://..."
                  value={contentImageDialog.url}
                />
              </label>

              <label className="fm-field">
                <span>متن جایگزین (Alt)</span>
                <input
                  onChange={(event) => setContentImageDialog((current) => ({ ...current, alt: event.target.value }))}
                  placeholder="توضیح تصویر برای سئو و دسترس‌پذیری"
                  value={contentImageDialog.alt}
                />
              </label>

              {contentImageDialog.url.trim() ? (
                <div className="admin-products-image-preview">
                  <img alt={contentImageDialog.alt || 'پیش‌نمایش تصویر'} src={contentImageDialog.url} />
                </div>
              ) : null}
            </div>
            <div className="carousel-dialog__footer">
              <button className="content-primary-action" onClick={handleContentImageInsert} type="button">
                درج در متن مقاله
              </button>
              <button className="content-secondary-action" onClick={() => setIsContentImageDialogOpen(false)} type="button">
                لغو
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {isCarouselDialogOpen ? (
        <div className="carousel-dialog" role="dialog" aria-modal="true" aria-label="درج کاروسل محصول">
          <button className="carousel-dialog__backdrop" onClick={() => setIsCarouselDialogOpen(false)} type="button" aria-label="بستن" />
          <div className="carousel-dialog__panel">
            <div className="carousel-dialog__header">
              <h3>درج کاروسل محصول</h3>
              <button className="content-secondary-action" onClick={() => setIsCarouselDialogOpen(false)} type="button">
                بستن
              </button>
            </div>
            <div className="carousel-dialog__body">
              <label className="fm-field">
                <span>منبع محصولات</span>
                <select
                  onChange={(event) =>
                    setCarouselDialog((current) => ({
                      ...current,
                      source: event.target.value as CarouselSource,
                      key: '',
                    }))
                  }
                  value={carouselDialog.source}
                >
                  <option value="category">دسته‌بندی محصول</option>
                  <option value="productType">نوع محصول</option>
                  <option value="element">جزء تشکیل‌دهنده</option>
                </select>
              </label>

              <label className="fm-field">
                <span>آیتم</span>
                <select
                  onChange={(event) => setCarouselDialog((current) => ({ ...current, key: event.target.value }))}
                  value={carouselDialog.key}
                >
                  <option value="">انتخاب کنید</option>
                  {carouselOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="fm-field">
                <span>تعداد محصول</span>
                <input
                  inputMode="numeric"
                  onChange={(event) => setCarouselDialog((current) => ({ ...current, limit: event.target.value }))}
                  value={carouselDialog.limit}
                />
              </label>

              <label className="fm-field">
                <span>عنوان بخش (اختیاری)</span>
                <input
                  onChange={(event) => setCarouselDialog((current) => ({ ...current, title: event.target.value }))}
                  placeholder="مثلاً: محصولات پیشنهادی"
                  value={carouselDialog.title}
                />
              </label>
            </div>
            <div className="carousel-dialog__footer">
              <button className="content-primary-action" onClick={handleCarouselInsert} type="button">
                درج در متن مقاله
              </button>
              <button className="content-secondary-action" onClick={() => setIsCarouselDialogOpen(false)} type="button">
                لغو
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
