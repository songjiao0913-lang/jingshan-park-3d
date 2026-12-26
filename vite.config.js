import {defineConfig} from 'vite'

// Keep runtime assets relative to the page, including on GitHub project sites.
export default defineConfig({
  base:'./',
  build:{
    rolldownOptions:{
      output:{
        codeSplitting:{groups:[
          {name:'three-core',test:/three\/build\/three\.core\.js$/,priority:2},
          {name:'three-renderer',test:/three\/build\/three\.module\.js$/,priority:1}
        ]}
      }
    }
  }
})
