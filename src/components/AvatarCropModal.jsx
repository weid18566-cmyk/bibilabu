import ImageCropModal from './ImageCropModal';

const AvatarCropModal = (props) => <ImageCropModal variant="avatar" {...props} />;

export { cropImageToAvatar } from '../lib/imageCrop';
export default AvatarCropModal;
