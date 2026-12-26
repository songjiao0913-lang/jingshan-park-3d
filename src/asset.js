// A project site may be mounted under a path such as /jingshan-park-3d/.
export const asset=path=>(import.meta.env?.BASE_URL??'/')+path.replace(/^\//,'')
