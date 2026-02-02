class ToastModel {
	id: number = 0;
	type: 'info' | 'success' | 'error' = 'info';
	dismissible: boolean = true;
	timeout: number = 3000;
	message: string = '';
	dismiss: (s: string) => void = () => {};
}

export default ToastModel;
