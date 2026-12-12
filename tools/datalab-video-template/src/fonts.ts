import {loadFont} from '@remotion/google-fonts/OpenSans';
import {loadFont as loadTitillium} from '@remotion/google-fonts/TitilliumWeb';

const {fontFamily: openSans} = loadFont('normal', {
  weights: ['400', '600', '700'],
  subsets: ['latin'],
});

const {fontFamily: titillium} = loadTitillium('normal', {
  weights: ['700'],
  subsets: ['latin'],
});

export const fonts = {
  body: openSans,
  display: titillium,
};