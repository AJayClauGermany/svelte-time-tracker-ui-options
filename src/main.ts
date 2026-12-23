import '@fontsource-variable/archivo/wdth.css'
import './site/app.css'
import { mount } from 'svelte'
import App from './site/App.svelte'

mount(App, { target: document.getElementById('app')! })
