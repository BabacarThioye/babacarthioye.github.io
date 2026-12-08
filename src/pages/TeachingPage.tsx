import { TeachingCourseCatalog } from '../features/content/TeachingCourseCatalog'
import { SectionLayout } from '../features/content/SectionLayout'

export function TeachingPage() {
  return (
    <SectionLayout section="teaching">
      {(copy) => <TeachingCourseCatalog copy={copy} />}
    </SectionLayout>
  )
}
